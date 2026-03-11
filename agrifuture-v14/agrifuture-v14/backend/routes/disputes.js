'use strict';
const express  = require('express');
const router   = express.Router();
const Dispute  = require('../models/Dispute');
const { protect, isAdmin } = require('../middlewares/auth');

router.use(protect);

// GET /api/disputes
router.get('/', async (req, res) => {
  const { status, priority, type, page = 1, limit = 20 } = req.query;
  const filter = req.user.role === 'admin'
    ? {}
    : { $or: [{ raisedBy: req.user._id }, { against: req.user._id }, { assignedTo: req.user._id }] };
  if (status)   filter.status   = status;
  if (priority) filter.priority = priority;
  if (type)     filter.type     = type;
  const skip = (page-1)*limit;
  const [total, disputes] = await Promise.all([
    Dispute.countDocuments(filter),
    Dispute.find(filter)
      .populate('raisedBy against assignedTo', 'name email role avatar')
      .populate('order', 'orderNumber totalAmount')
      .populate('shipment', 'shipmentNumber')
      .sort({ priority: -1, createdAt: -1 }).skip(skip).limit(Number(limit)),
  ]);
  res.json({ success: true, total, data: { disputes } });
});

// GET /api/disputes/:id
router.get('/:id', async (req, res) => {
  const dispute = await Dispute.findById(req.params.id)
    .populate('raisedBy against assignedTo', 'name email role avatar phone')
    .populate('order', 'orderNumber totalAmount items status')
    .populate('shipment', 'shipmentNumber status cargo')
    .populate('messages.sender', 'name role avatar')
    .populate('evidence.uploadedBy', 'name role');
  if (!dispute) return res.status(404).json({ success: false, message: 'Dispute not found.' });
  const ids = [dispute.raisedBy?._id, dispute.against?._id, dispute.assignedTo?._id].filter(Boolean).map(String);
  if (req.user.role !== 'admin' && !ids.includes(req.user._id.toString())) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }
  res.json({ success: true, data: { dispute } });
});

// POST /api/disputes
router.post('/', async (req, res) => {
  const dispute = await Dispute.create({
    ...req.body,
    raisedBy:     req.user._id,
    raisedByRole: req.user.role,
    status:       'open',
    lastMessage:  new Date(),
  });
  const populated = await Dispute.findById(dispute._id).populate('raisedBy against', 'name email role');
  res.status(201).json({ success: true, data: { dispute: populated } });
});

// POST /api/disputes/:id/messages
router.post('/:id/messages', async (req, res) => {
  const dispute = await Dispute.findById(req.params.id);
  if (!dispute) return res.status(404).json({ success: false, message: 'Dispute not found.' });
  const ids = [dispute.raisedBy, dispute.against, dispute.assignedTo].filter(Boolean).map(String);
  if (req.user.role !== 'admin' && !ids.includes(req.user._id.toString())) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }
  dispute.messages.push({
    sender:      req.user._id,
    senderRole:  req.user.role,
    senderName:  req.user.name,
    message:     req.body.message,
    attachments: req.body.attachments || [],
    isInternal:  req.body.isInternal && req.user.role === 'admin' ? true : false,
  });
  dispute.lastMessage = new Date();
  if (dispute.status === 'open') dispute.status = 'under_review';
  await dispute.save();
  const updated = await Dispute.findById(dispute._id).populate('messages.sender', 'name role avatar');
  res.json({ success: true, data: { dispute: updated } });
});

// POST /api/disputes/:id/evidence
router.post('/:id/evidence', async (req, res) => {
  const dispute = await Dispute.findById(req.params.id);
  if (!dispute) return res.status(404).json({ success: false, message: 'Dispute not found.' });
  const ids = [dispute.raisedBy, dispute.against].filter(Boolean).map(String);
  if (req.user.role !== 'admin' && !ids.includes(req.user._id.toString())) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }
  dispute.evidence.push({ ...req.body, uploadedBy: req.user._id, uploadedAt: new Date() });
  await dispute.save();
  res.json({ success: true, data: { dispute } });
});

// PATCH /api/disputes/:id/assign — admin assigns
router.patch('/:id/assign', isAdmin, async (req, res) => {
  const dispute = await Dispute.findByIdAndUpdate(
    req.params.id,
    { assignedTo: req.body.adminId || req.user._id, status: 'under_review' },
    { new: true }
  ).populate('raisedBy against assignedTo', 'name email role');
  if (!dispute) return res.status(404).json({ success: false, message: 'Dispute not found.' });
  res.json({ success: true, data: { dispute } });
});

// PATCH /api/disputes/:id/escalate — escalate priority
router.patch('/:id/escalate', isAdmin, async (req, res) => {
  const priorityMap = { low:'medium', medium:'high', high:'critical' };
  const dispute = await Dispute.findById(req.params.id);
  if (!dispute) return res.status(404).json({ success: false, message: 'Dispute not found.' });
  dispute.priority    = priorityMap[dispute.priority] || 'critical';
  dispute.escalatedAt = new Date();
  // Recalculate SLA
  const hoursMap = { critical: 4, high: 24, medium: 72, low: 168 };
  dispute.dueBy = new Date(Date.now() + (hoursMap[dispute.priority] || 24) * 3600000);
  await dispute.save();
  res.json({ success: true, data: { dispute } });
});

// PATCH /api/disputes/:id/resolve — admin resolves
router.patch('/:id/resolve', isAdmin, async (req, res) => {
  const dispute = await Dispute.findByIdAndUpdate(req.params.id, {
    status:         'resolved',
    resolution:     req.body.resolution,
    resolvedAmount: req.body.resolvedAmount || 0,
    resolutionType: req.body.resolutionType,
    resolvedBy:     req.user._id,
    resolvedAt:     new Date(),
    closedAt:       new Date(),
  }, { new: true }).populate('raisedBy against resolvedBy', 'name email role');
  if (!dispute) return res.status(404).json({ success: false, message: 'Dispute not found.' });
  res.json({ success: true, data: { dispute } });
});

// PATCH /api/disputes/:id/close — close dispute
router.patch('/:id/close', isAdmin, async (req, res) => {
  const dispute = await Dispute.findByIdAndUpdate(req.params.id, { status: 'closed', closedAt: new Date() }, { new: true });
  if (!dispute) return res.status(404).json({ success: false, message: 'Dispute not found.' });
  res.json({ success: true, data: { dispute } });
});

// PATCH /api/disputes/:id/withdraw — user withdraws own dispute
router.patch('/:id/withdraw', async (req, res) => {
  const dispute = await Dispute.findOne({ _id: req.params.id, raisedBy: req.user._id, status: { $in: ['open','under_review'] } });
  if (!dispute) return res.status(404).json({ success: false, message: 'Dispute not found or cannot be withdrawn.' });
  dispute.status   = 'withdrawn';
  dispute.closedAt = new Date();
  await dispute.save();
  res.json({ success: true, data: { dispute } });
});

// GET /api/disputes/stats/summary — dispute stats
router.get('/stats/summary', async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { $or: [{ raisedBy: req.user._id }, { against: req.user._id }] };
  const [open, underReview, resolved, total] = await Promise.all([
    Dispute.countDocuments({ ...filter, status: 'open' }),
    Dispute.countDocuments({ ...filter, status: 'under_review' }),
    Dispute.countDocuments({ ...filter, status: 'resolved' }),
    Dispute.countDocuments(filter),
  ]);
  res.json({ success: true, data: { open, underReview, resolved, total } });
});

module.exports = router;
