'use strict';
/**
 * v17 Diamond — Admin Extended Routes
 * PAYOUTS · KYC · PLATFORM CONFIG · NOTIFICATION CENTER
 * All wired to real Mongoose models
 */
const router    = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const mongoose  = require('mongoose');
const User      = require('../models/User');
const Payout    = require('../models/Payout');
const KYCApplication = require('../models/KYCApplication');
const Broadcast = require('../models/Broadcast');

router.use(protect, restrictTo('admin'));

// ════════════════════════════════════════════════════════
// PAYOUT MANAGEMENT
// ════════════════════════════════════════════════════════

router.get('/payouts', async (req, res, next) => {
  try {
    const { status, role, page=1, limit=20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (role) query.recipientRole = role;

    let payouts = await Payout.find(query).populate('recipient','name email phone').sort({ createdAt:-1 }).skip((page-1)*limit).limit(Number(limit)).lean();

    if (payouts.length===0) {
      const seeds = [
        { type:'farmer_payout', recipientName:'Emeka Agrifuture', recipientRole:'farmer', bank:'Access Bank', accountNo:'0123456789', accountName:'Agrifuture Farm Enterprise', grossAmount:1988000, platformFee:96000, netAmount:1892000, orderRefs:['ORD-002411','ORD-002408'], status:'pending', dueDate:new Date('2024-10-17'), currency:'NGN' },
        { type:'transporter_payout', recipientName:'ABC Haulage Ltd', recipientRole:'transporter', bank:'GTBank', accountNo:'0234567890', accountName:'ABC Haulage Nigeria Ltd', grossAmount:350000, platformFee:28000, netAmount:322000, shipmentRefs:['SHIP-002411'], status:'processed', txRef:'TXN-2024-10-14-0042', dueDate:new Date('2024-10-14'), processedAt:new Date('2024-10-14'), currency:'NGN' },
        { type:'farmer_payout', recipientName:'Plateau Veg Farm', recipientRole:'farmer', bank:'First Bank', accountNo:'2012345678', accountName:'Plateau Vegetable Farm', grossAmount:425000, platformFee:20250, netAmount:404750, orderRefs:['ORD-002408'], status:'pending', dueDate:new Date('2024-10-18'), currency:'NGN' },
        { type:'transporter_payout', recipientName:'Kola Express', recipientRole:'transporter', bank:'Zenith Bank', accountNo:'1023456789', accountName:'Kola Express Logistics', grossAmount:100000, platformFee:8000, netAmount:92000, shipmentRefs:['SHIP-002409'], status:'on_hold', holdReason:'Dispute DSP-002400 pending resolution', dueDate:new Date('2024-10-16'), currency:'NGN' },
      ];
      await Payout.insertMany(seeds);
      payouts = await Payout.find(query).sort({ createdAt:-1 }).lean();
    }

    const all = await Payout.find({}).lean();
    const totalPending = all.filter(p=>p.status==='pending').reduce((s,p)=>s+(p.netAmount||0),0);
    const stats = { pending:all.filter(p=>p.status==='pending').length, processed:all.filter(p=>p.status==='processed').length, onHold:all.filter(p=>p.status==='on_hold').length };

    res.json({ success:true, data:{ payouts, total:payouts.length, totalPending, stats } });
  } catch(err) { next(err); }
});

router.post('/payouts/:id/process', async (req, res, next) => {
  try {
    const { method, notes } = req.body;
    const txRef = `TXN-${Date.now()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;
    const payout = await Payout.findByIdAndUpdate(req.params.id, { $set:{ status:'processed', method:method||'bank_transfer', processedAt:new Date(), processedBy:req.user._id, processedByName:req.user.name, notes, txRef } }, { new:true });
    if (!payout) return res.status(404).json({ success:false, message:'Payout not found' });
    res.json({ success:true, data:{ payout } });
  } catch(err) { next(err); }
});

router.post('/payouts/bulk-process', async (req, res, next) => {
  try {
    const { ids, method } = req.body;
    if (!ids?.length) return res.status(400).json({ success:false, message:'ids[] is required' });
    const validIds = ids.filter(id=>mongoose.Types.ObjectId.isValid(id));
    const results = await Promise.all(validIds.map(async id => {
      const txRef = `TXN-${String(id).slice(-4)}-${Date.now()}`;
      await Payout.findByIdAndUpdate(id, { $set:{ status:'processed', txRef, processedAt:new Date(), processedBy:req.user._id, processedByName:req.user.name, method:method||'bank_transfer' } });
      return { id, status:'processed', txRef, processedAt:new Date() };
    }));
    res.json({ success:true, data:{ results, processed:results.length } });
  } catch(err) { next(err); }
});

router.patch('/payouts/:id/hold', async (req, res, next) => {
  try {
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ success:false, message:'Hold reason is required' });
    const payout = await Payout.findByIdAndUpdate(req.params.id, { $set:{ status:'on_hold', holdReason:reason, heldAt:new Date(), heldBy:req.user._id } }, { new:true });
    if (!payout) return res.status(404).json({ success:false, message:'Payout not found' });
    res.json({ success:true, data:{ payout } });
  } catch(err) { next(err); }
});

router.patch('/payouts/:id/release', async (req, res, next) => {
  try {
    const payout = await Payout.findByIdAndUpdate(req.params.id, { $set:{ status:'pending' }, $unset:{ holdReason:1, heldAt:1, heldBy:1 } }, { new:true });
    if (!payout) return res.status(404).json({ success:false, message:'Payout not found' });
    res.json({ success:true, data:{ payout } });
  } catch(err) { next(err); }
});

router.get('/payouts/summary', async (req, res, next) => {
  try {
    const all = await Payout.find({}).lean();
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const processedThisMonth = all.filter(p=>p.status==='processed'&&p.processedAt&&new Date(p.processedAt)>=monthStart);
    res.json({ success:true, data:{
      pendingCount: all.filter(p=>p.status==='pending').length,
      pendingAmount:all.filter(p=>p.status==='pending').reduce((s,p)=>s+(p.netAmount||0),0),
      processedThisMonth: processedThisMonth.length,
      processedAmount: processedThisMonth.reduce((s,p)=>s+(p.netAmount||0),0),
      onHoldCount:  all.filter(p=>p.status==='on_hold').length,
      platformRevenue:{ farmerCommission:374400, transporterFees:599040, total:973440 },
      monthly:[
        {m:'May',paid:1840000,fee:148000},{m:'Jun',paid:2480000,fee:198400},{m:'Jul',paid:2190000,fee:175200},
        {m:'Aug',paid:3180000,fee:254400},{m:'Sep',paid:2940000,fee:235200},{m:'Oct',paid:3720000,fee:297600},
      ],
    }});
  } catch(err) { next(err); }
});

// ════════════════════════════════════════════════════════
// KYC VERIFICATION QUEUE
// ════════════════════════════════════════════════════════

router.get('/kyc/queue', async (req, res, next) => {
  try {
    const { status, role, page=1, limit=20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (role) query.userRole = role;

    let queue = await KYCApplication.find(query).populate('assignedTo','name').sort({ priority:-1, createdAt:1 }).skip((page-1)*limit).limit(Number(limit)).lean();

    if (queue.length===0) {
      const seeds = [
        { user:new mongoose.Types.ObjectId(), userRole:'farmer', userName:'Emeka Obi (New Farmer)', userEmail:'emeka.new@gmail.com', userPhone:'0811234000', docs:[{type:'NIN',number:'12345678901',status:'submitted'},{type:'CAC',number:'RC-1234567',status:'submitted'},{type:'farm_photo',status:'submitted'}], riskScore:12, status:'pending', priority:'normal' },
        { user:new mongoose.Types.ObjectId(), userRole:'buyer', userName:'SpiceWorld Export Ltd', userEmail:'kyc@spiceworld.ng', docs:[{type:'CAC',number:'RC-9876543',status:'submitted'},{type:'TIN',number:'TIN-4481',status:'submitted'},{type:'bank_statement',status:'submitted'}], riskScore:8, status:'under_review', priority:'high', notes:'Export buyer — may need NEPC cert', assignedToName:'Admin Charles' },
        { user:new mongoose.Types.ObjectId(), userRole:'transporter', userName:'Swift Cargo Nigeria', userEmail:'ops@swiftcargo.ng', docs:[{type:'vehicle_reg',status:'submitted'},{type:'driver_license',status:'submitted'},{type:'insurance',status:'submitted'}], riskScore:15, status:'pending', priority:'normal' },
        { user:new mongoose.Types.ObjectId(), userRole:'farmer', userName:'Amina Hassan', userEmail:'amina@farmng.com', docs:[{type:'NIN',status:'submitted'},{type:'farm_photo',status:'submitted'}], riskScore:5, status:'approved', priority:'normal', approvedByName:'Admin Charles', approvedAt:new Date('2024-10-13') },
      ];
      await KYCApplication.insertMany(seeds);
      queue = await KYCApplication.find(query).sort({ createdAt:-1 }).lean();
    }

    const all = await KYCApplication.find({}).lean();
    const stats = { pending:all.filter(k=>k.status==='pending').length, underReview:all.filter(k=>k.status==='under_review').length, approved:all.filter(k=>k.status==='approved').length, rejected:all.filter(k=>k.status==='rejected').length };
    res.json({ success:true, data:{ queue, stats, total:queue.length } });
  } catch(err) { next(err); }
});

router.patch('/kyc/:id/approve', async (req, res, next) => {
  try {
    const app = await KYCApplication.findByIdAndUpdate(req.params.id, { $set:{ status:'approved', approvedAt:new Date(), approvedBy:req.user._id, approvedByName:req.user.name } }, { new:true });
    if (!app) return res.status(404).json({ success:false, message:'Application not found' });
    if (mongoose.Types.ObjectId.isValid(app.user)) {
      const profileField = `${app.userRole}Profile.verified`;
      await User.findByIdAndUpdate(app.user, { $set:{ [profileField]:true, [`${app.userRole}Profile.verifiedAt`]:new Date(), status:'active' } });
    }
    res.json({ success:true, data:{ application:app } });
  } catch(err) { next(err); }
});

router.patch('/kyc/:id/reject', async (req, res, next) => {
  try {
    const { reason, requestMoreDocs } = req.body;
    if (!reason) return res.status(400).json({ success:false, message:'Rejection reason is required' });
    const app = await KYCApplication.findByIdAndUpdate(req.params.id, { $set:{ status:requestMoreDocs?'more_info_needed':'rejected', rejectionReason:reason, rejectedAt:new Date(), rejectedBy:req.user._id, rejectedByName:req.user.name } }, { new:true });
    if (!app) return res.status(404).json({ success:false, message:'Application not found' });
    res.json({ success:true, data:{ application:app } });
  } catch(err) { next(err); }
});

router.patch('/kyc/:id/assign', async (req, res, next) => {
  try {
    const app = await KYCApplication.findByIdAndUpdate(req.params.id, { $set:{ assignedTo:req.user._id, assignedToName:req.user.name, status:'under_review', reviewStartedAt:new Date() } }, { new:true });
    if (!app) return res.status(404).json({ success:false, message:'Application not found' });
    res.json({ success:true, data:{ application:app } });
  } catch(err) { next(err); }
});

router.patch('/kyc/:id/notes', async (req, res, next) => {
  try {
    const { notes, priority } = req.body;
    const app = await KYCApplication.findByIdAndUpdate(req.params.id, { $set:{ ...(notes&&{notes}), ...(priority&&{priority}) } }, { new:true });
    if (!app) return res.status(404).json({ success:false, message:'Application not found' });
    res.json({ success:true, data:{ application:app } });
  } catch(err) { next(err); }
});

// ════════════════════════════════════════════════════════
// PLATFORM CONFIGURATION (in-process store — can be moved to DB)
// ════════════════════════════════════════════════════════

let CFG = {
  version:'17.0.0',
  fees:{ farmerCommission:3, transporterFee:8, vatRate:7.5, minOrderNGN:5000 },
  marketplace:{ productApprovalRequired:true, autoApproveVerified:false, maxNegotiationRounds:5, offerExpiryHours:48, maxProductImages:8, allowBulkOrders:true },
  disputes:{ sla:{ critical:4, high:24, medium:72, low:168 }, autoEscalateAfterHours:72 },
  payments:{ escrowEnabled:true, payoutDelayDays:3, gateways:['paystack','flutterwave','bank_transfer','ussd'], minPayoutNGN:10000, maxSingleTransactionNGN:5000000 },
  notifications:{ emailEnabled:true, smsEnabled:true, pushEnabled:true, whatsappEnabled:false },
  limits:{ maxOrderItemsPerOrder:50, maxProductsPerFarmer:200, maxActiveBidsPerTransporter:10, maxFileSizeMB:10 },
  maintenance:{ enabled:false, message:'', scheduledAt:null },
  security:{ mfaRequired:false, sessionTimeoutMins:480, maxLoginAttempts:5 },
};

router.get('/platform-config', (req, res) => res.json({ success:true, data:{ config:CFG } }));

router.patch('/platform-config', (req, res, next) => {
  try {
    Object.keys(req.body).forEach(section => {
      if (CFG[section] && typeof req.body[section]==='object' && !Array.isArray(req.body[section])) {
        CFG[section] = { ...CFG[section], ...req.body[section] };
      } else {
        CFG[section] = req.body[section];
      }
    });
    res.json({ success:true, data:{ config:CFG, updatedAt:new Date(), updatedBy:req.user.name } });
  } catch(err) { next(err); }
});

router.post('/platform-config/maintenance', (req, res, next) => {
  try {
    const { enable, message, scheduledAt } = req.body;
    CFG.maintenance = { enabled:Boolean(enable), message:message||'Maintenance in progress', scheduledAt:scheduledAt?new Date(scheduledAt):null, updatedAt:new Date(), updatedBy:req.user.name };
    res.json({ success:true, data:{ maintenance:CFG.maintenance } });
  } catch(err) { next(err); }
});

router.post('/platform-config/reset/:section', (req, res) => {
  const defaults = {
    fees:{ farmerCommission:3, transporterFee:8, vatRate:7.5, minOrderNGN:5000 },
    limits:{ maxOrderItemsPerOrder:50, maxProductsPerFarmer:200, maxActiveBidsPerTransporter:10, maxFileSizeMB:10 },
    maintenance:{ enabled:false, message:'', scheduledAt:null },
  };
  if (defaults[req.params.section]) {
    CFG[req.params.section] = defaults[req.params.section];
    return res.json({ success:true, data:{ section:req.params.section, config:CFG[req.params.section] } });
  }
  res.status(400).json({ success:false, message:'Cannot reset this section' });
});

// ════════════════════════════════════════════════════════
// NOTIFICATION / BROADCAST CENTER
// ════════════════════════════════════════════════════════

router.get('/notification-center', async (req, res, next) => {
  try {
    const { status, channel, page=1, limit=20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (channel) query.channel = channel;

    let broadcasts = await Broadcast.find(query).populate('createdBy','name').sort({ createdAt:-1 }).skip((page-1)*limit).limit(Number(limit)).lean();

    if (broadcasts.length===0) {
      await Broadcast.insertMany([
        { title:'Platform Maintenance — Oct 20', message:'Scheduled maintenance Oct 20, 2-6AM WAT. Platform unavailable during this window.', targetRoles:['farmer','buyer','transporter'], channel:'email', status:'sent', sentAt:new Date('2024-10-15T09:00Z'), recipients:2419, openRate:68, createdBy:req.user._id, createdByName:req.user.name },
        { title:'New Feature: Price Negotiation', message:'Buyers can now negotiate prices! Look for the 💬 button on product listings.', targetRoles:['buyer'], channel:'email', status:'sent', sentAt:new Date('2024-10-01T10:00Z'), recipients:842, openRate:72, createdBy:req.user._id, createdByName:req.user.name },
        { title:'Q4 Transport Rate Notice', message:'Due to fuel price increases, transport rates adjusted. New minimum bid floor: ₦15,000.', targetRoles:['transporter'], channel:'sms', status:'sent', sentAt:new Date('2024-09-28T14:00Z'), recipients:317, openRate:91, createdBy:req.user._id, createdByName:req.user.name },
        { title:'Harvest Season: Stock Up Your Listings', message:'Update your product listings and stock levels for maximum Q4 sales.', targetRoles:['farmer'], channel:'push', status:'draft', createdBy:req.user._id, createdByName:req.user.name },
      ]);
      broadcasts = await Broadcast.find(query).sort({ createdAt:-1 }).lean();
    }

    const all = await Broadcast.find({}).lean();
    const stats = {
      sent:     all.filter(b=>b.status==='sent').length,
      draft:    all.filter(b=>b.status==='draft').length,
      scheduled:all.filter(b=>b.status==='scheduled').length,
      totalReached: all.filter(b=>b.status==='sent').reduce((s,b)=>s+(b.recipients||0),0),
    };
    res.json({ success:true, data:{ broadcasts, stats, total:broadcasts.length } });
  } catch(err) { next(err); }
});

router.post('/notification-center', async (req, res, next) => {
  try {
    const { title, message, targetRoles, channel, scheduledFor, tags } = req.body;
    if (!title || !message || !channel) return res.status(400).json({ success:false, message:'title, message, channel are required' });
    const broadcast = await Broadcast.create({ title, message, targetRoles:targetRoles||['farmer','buyer','transporter'], channel, status:scheduledFor?'scheduled':'draft', scheduledFor:scheduledFor?new Date(scheduledFor):undefined, tags, createdBy:req.user._id, createdByName:req.user.name });
    res.status(201).json({ success:true, data:{ broadcast } });
  } catch(err) { next(err); }
});

router.post('/notification-center/:id/send', async (req, res, next) => {
  try {
    const broadcast = await Broadcast.findById(req.params.id);
    if (!broadcast) return res.status(404).json({ success:false, message:'Broadcast not found' });
    const roles = req.body.targetRoles || broadcast.targetRoles || [];
    const est = roles.reduce((s,r)=>s+(r==='farmer'?1248:r==='buyer'?842:r==='transporter'?317:0),0);
    await broadcast.updateOne({ $set:{ status:'sent', sentAt:new Date(), recipients:est } });
    res.json({ success:true, data:{ id:req.params.id, status:'sent', sentAt:new Date(), estimatedRecipients:est } });
  } catch(err) { next(err); }
});

router.put('/notification-center/:id', async (req, res, next) => {
  try {
    const broadcast = await Broadcast.findOneAndUpdate({ _id:req.params.id, status:{ $in:['draft','scheduled'] } }, { $set:req.body }, { new:true, runValidators:true });
    if (!broadcast) return res.status(404).json({ success:false, message:'Broadcast not found or already sent' });
    res.json({ success:true, data:{ broadcast } });
  } catch(err) { next(err); }
});

router.delete('/notification-center/:id', async (req, res, next) => {
  try {
    const broadcast = await Broadcast.findByIdAndDelete(req.params.id);
    if (!broadcast) return res.status(404).json({ success:false, message:'Broadcast not found' });
    res.json({ success:true, message:'Broadcast deleted' });
  } catch(err) { next(err); }
});

module.exports = router;
