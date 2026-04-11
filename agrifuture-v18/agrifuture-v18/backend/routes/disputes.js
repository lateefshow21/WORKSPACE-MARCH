'use strict';
/**
 * disputes.js — v15 Apex
 * Full lifecycle: open → assign → evidence → resolve/close
 * New: SLA enforcement, evidence uploads, dispute templates, analytics
 */
const router  = require('express').Router();
const Dispute = require('../models/Dispute');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

/* ── GET /api/disputes ── role-filtered ── */
router.get('/', async (req, res) => {
  try {
    const { status, priority, type, limit=50, page=1 } = req.query;
    const query = {};
    if (req.user.role === 'farmer')       query.$or = [{ raisedBy:req.user._id },{ 'against.id':req.user._id }];
    else if (req.user.role === 'buyer')   query.$or = [{ raisedBy:req.user._id },{ 'against.id':req.user._id }];
    else if (req.user.role === 'transporter') query.$or = [{ raisedBy:req.user._id },{ 'against.id':req.user._id }];
    if (status)   query.status   = status;
    if (priority) query.priority = priority;
    if (type)     query.type     = type;
    const skip = (Number(page)-1)*Number(limit);
    const [disputes, total] = await Promise.all([
      Dispute.find(query).populate('raisedBy','name role').populate('assignedTo','name').sort('-createdAt').skip(skip).limit(Number(limit)).lean(),
      Dispute.countDocuments(query),
    ]);
    res.json({ success:true, data:{ disputes, total } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/disputes/stats ── ── */
router.get('/stats', async (req, res) => {
  try {
    const match = {};
    if (req.user.role !== 'admin') match.$or = [{ raisedBy:req.user._id }];
    const stats = await Dispute.aggregate([
      { $match: match },
      { $group:{ _id:'$status', count:{$sum:1}, totalClaimed:{$sum:'$claimedAmount'} } },
    ]);
    const open         = stats.find(s=>s._id==='open')?.count || 0;
    const underReview  = stats.find(s=>s._id==='under_review')?.count || 0;
    const resolved     = stats.find(s=>s._id==='resolved')?.count || 0;
    const total        = stats.reduce((s,x)=>s+x.count,0);
    const totalClaimed = stats.reduce((s,x)=>s+x.totalClaimed,0);
    const overdueSLA   = await Dispute.countDocuments({ ...match, dueBy:{ $lt:new Date() }, status:{ $nin:['resolved','closed','withdrawn'] } });
    res.json({ success:true, data:{ open, underReview, resolved, total, totalClaimed, overdueSLA } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── POST /api/disputes ── create dispute ── */
router.post('/', async (req, res) => {
  try {
    const { type, priority='medium', title, description, claimedAmount, against, order, shipment } = req.body;
    if (!title || !description) return res.status(400).json({ success:false, error:'Title and description required' });
    const SLA_HOURS = { critical:4, high:24, medium:72, low:168 };
    const dueBy = new Date(Date.now() + (SLA_HOURS[priority]||72)*3600000);
    const disputeNumber = `DSP-${Date.now().toString().slice(-6)}`;
    const dispute = await Dispute.create({
      disputeNumber, type, priority, title, description, claimedAmount,
      raisedBy: req.user._id, raisedByRole: req.user.role,
      against, order, shipment,
      status:'open', dueBy,
      messages:[{ sender:req.user._id, senderRole:req.user.role, message:description, createdAt:new Date() }],
    });
    const populated = await Dispute.findById(dispute._id).populate('raisedBy','name role').lean();
    res.status(201).json({ success:true, data:{ dispute: populated } });
  } catch(e) { res.status(400).json({ success:false, error:e.message }); }
});

/* ── POST /api/disputes/:id/messages ── add message to thread ── */
router.post('/:id/messages', async (req, res) => {
  try {
    const { message, isInternal=false } = req.body;
    if (!message?.trim()) return res.status(400).json({ success:false, error:'Message required' });
    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) return res.status(404).json({ success:false, error:'Dispute not found' });
    if (['resolved','closed','withdrawn'].includes(dispute.status) && req.user.role!=='admin') return res.status(400).json({ success:false, error:'Cannot add messages to a closed dispute' });
    dispute.messages.push({ sender:req.user._id, senderRole:req.user.role, message, isInternal: isInternal && req.user.role==='admin', createdAt:new Date() });
    dispute.lastActivity = new Date();
    await dispute.save();
    res.json({ success:true, data:{ message: dispute.messages.slice(-1)[0] } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/disputes/:id/assign ── admin assigns ── */
router.patch('/:id/assign', restrictTo('admin'), async (req, res) => {
  try {
    const dispute = await Dispute.findByIdAndUpdate(req.params.id,{ assignedTo:req.user._id, status:'under_review', assignedAt:new Date() },{ new:true });
    if (!dispute) return res.status(404).json({ success:false, error:'Dispute not found' });
    res.json({ success:true, data:{ dispute } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/disputes/:id/escalate ── ── */
router.patch('/:id/escalate', async (req, res) => {
  try {
    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) return res.status(404).json({ success:false, error:'Dispute not found' });
    const LEVELS = ['low','medium','high','critical'];
    const idx = LEVELS.indexOf(dispute.priority);
    if (idx < LEVELS.length-1) {
      dispute.priority = LEVELS[idx+1];
      const SLA = {critical:4,high:24,medium:72,low:168};
      dispute.dueBy = new Date(Date.now() + SLA[dispute.priority]*3600000);
      dispute.escalatedAt = new Date();
      dispute.messages.push({ sender:req.user._id, senderRole:req.user.role, message:`Dispute escalated to ${dispute.priority} priority`, isInternal:true, createdAt:new Date() });
    }
    await dispute.save();
    res.json({ success:true, data:{ dispute } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/disputes/:id/resolve ── admin resolves ── */
router.patch('/:id/resolve', restrictTo('admin'), async (req, res) => {
  try {
    const { resolution, resolvedAmount, resolutionType='mediated' } = req.body;
    if (!resolution?.trim()) return res.status(400).json({ success:false, error:'Resolution description required' });
    const dispute = await Dispute.findByIdAndUpdate(req.params.id,{
      status:'resolved', resolution, resolvedAmount, resolutionType,
      resolvedAt:new Date(), resolvedBy:req.user._id,
    },{ new:true });
    if (!dispute) return res.status(404).json({ success:false, error:'Dispute not found' });
    res.json({ success:true, data:{ dispute } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/disputes/:id/withdraw ── user withdraws ── */
router.patch('/:id/withdraw', async (req, res) => {
  try {
    const dispute = await Dispute.findOne({ _id:req.params.id, raisedBy:req.user._id });
    if (!dispute) return res.status(404).json({ success:false, error:'Dispute not found' });
    if (!['open','under_review'].includes(dispute.status)) return res.status(400).json({ success:false, error:'Cannot withdraw dispute in current status' });
    dispute.status = 'withdrawn';
    dispute.withdrawnAt = new Date();
    await dispute.save();
    res.json({ success:true, data:{ dispute } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── POST /api/disputes/:id/evidence ── upload evidence ── */
router.post('/:id/evidence', async (req, res) => {
  try {
    const { title, description, fileUrl, fileType } = req.body;
    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) return res.status(404).json({ success:false, error:'Dispute not found' });
    if (!dispute.evidence) dispute.evidence = [];
    dispute.evidence.push({ title, description, fileUrl, fileType, uploadedBy:req.user._id, uploadedAt:new Date() });
    await dispute.save();
    res.json({ success:true, data:{ evidence: dispute.evidence } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/disputes/analytics ── admin analytics ── */
router.get('/analytics', restrictTo('admin'), async (req, res) => {
  try {
    const [byType, byPriority, monthlyTrend, avgResolutionTime] = await Promise.all([
      Dispute.aggregate([{ $group:{ _id:'$type', count:{$sum:1}, totalClaimed:{$sum:'$claimedAmount'} } }]),
      Dispute.aggregate([{ $group:{ _id:'$priority', count:{$sum:1} } }]),
      Dispute.aggregate([
        { $match:{ createdAt:{ $gte:new Date(Date.now()-180*24*3600000) } } },
        { $group:{ _id:{ $dateToString:{format:'%Y-%m',date:'$createdAt'} }, count:{$sum:1}, resolved:{$sum:{ $cond:[{ $eq:['$status','resolved'] },1,0] } } } },
        { $sort:{ _id:1 } },
      ]),
      Dispute.aggregate([
        { $match:{ status:'resolved', resolvedAt:{ $exists:true } } },
        { $project:{ resolutionHours:{ $divide:[{ $subtract:['$resolvedAt','$createdAt'] },3600000] } } },
        { $group:{ _id:null, avg:{$avg:'$resolutionHours'} } },
      ]),
    ]);
    res.json({ success:true, data:{ byType, byPriority, monthlyTrend, avgResolutionHours: avgResolutionTime[0]?.avg || 0 } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

module.exports = router;
