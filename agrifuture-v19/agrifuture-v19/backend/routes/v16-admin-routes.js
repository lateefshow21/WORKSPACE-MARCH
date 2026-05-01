'use strict';
/**
 * v16 Pinnacle — Admin extended routes
 * PAYOUT MANAGEMENT, KYC VERIFICATION, PLATFORM CONFIG, NOTIFICATION CENTER
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const User = require('../models/User');

router.use(protect, restrictTo('admin'));

// ─── PAYOUT MANAGEMENT ──────────────────────────────────────────────
const PAYOUTS = [
  { _id:'py1', type:'farmer_payout', recipient:{name:'Emeka Agrifuture',role:'farmer',bank:'Access Bank',accountNo:'0123456789',accountName:'Agrifuture Farm Enterprise'}, grossAmount:1988000, platformFee:96000, netAmount:1892000, orders:['ORD-002411','ORD-002408','ORD-002405'], status:'pending', dueDate:'2024-10-17', currency:'NGN', createdAt:'2024-10-15' },
  { _id:'py2', type:'transporter_payout', recipient:{name:'ABC Haulage Ltd',role:'transporter',bank:'GTBank',accountNo:'0234567890',accountName:'ABC Haulage Nigeria Ltd'}, grossAmount:350000, platformFee:28000, netAmount:322000, shipments:['SHIP-002411','SHIP-002408'], status:'processed', dueDate:'2024-10-14', processedAt:'2024-10-14T14:00Z', currency:'NGN', txRef:'TXN-2024-10-14-0042', createdAt:'2024-10-14' },
  { _id:'py3', type:'farmer_payout', recipient:{name:'Plateau Veg Farm',role:'farmer',bank:'First Bank',accountNo:'2012345678',accountName:'Plateau Vegetable Farm'}, grossAmount:425000, platformFee:20250, netAmount:404750, orders:['ORD-002408'], status:'pending', dueDate:'2024-10-18', currency:'NGN', createdAt:'2024-10-15' },
  { _id:'py4', type:'transporter_payout', recipient:{name:'Kola Express',role:'transporter',bank:'Zenith Bank',accountNo:'1023456789',accountName:'Kola Express Logistics'}, grossAmount:100000, platformFee:8000, netAmount:92000, shipments:['SHIP-002409'], status:'on_hold', holdReason:'Dispute DSP-002400 pending resolution', dueDate:'2024-10-16', currency:'NGN', createdAt:'2024-10-13' },
];
router.get('/payouts', (req,res) => {
  const { status, role } = req.query;
  let payouts = PAYOUTS;
  if (status) payouts = payouts.filter(p=>p.status===status);
  if (role) payouts = payouts.filter(p=>p.recipient.role===role);
  const totalPending = payouts.filter(p=>p.status==='pending').reduce((s,p)=>s+p.netAmount,0);
  res.json({ status:'success', data:{ payouts, total:payouts.length, totalPending, stats:{ pending:PAYOUTS.filter(p=>p.status==='pending').length, processed:PAYOUTS.filter(p=>p.status==='processed').length, onHold:PAYOUTS.filter(p=>p.status==='on_hold').length }}});
});
router.post('/payouts/:id/process', (req,res) => {
  const { method, notes } = req.body;
  res.json({ status:'success', data:{ id:req.params.id, status:'processed', txRef:`TXN-${Date.now()}`, method, processedAt:new Date(), processedBy:req.user.name, notes }});
});
router.post('/payouts/bulk-process', (req,res) => {
  const { ids, method } = req.body;
  const results = ids.map(id=>({ id, status:'processed', txRef:`TXN-${id}-${Date.now()}`, processedAt:new Date() }));
  res.json({ status:'success', data:{ results, processed:results.length }});
});
router.patch('/payouts/:id/hold', (req,res) => {
  const { reason } = req.body;
  res.json({ status:'success', data:{ id:req.params.id, status:'on_hold', holdReason:reason, updatedAt:new Date() }});
});
router.get('/payouts/summary', (req,res) => {
  res.json({ status:'success', data:{
    pendingCount:2, pendingAmount:2296750,
    processedThisMonth:18, processedAmount:12480000,
    onHoldCount:1, onHoldAmount:92000,
    platformRevenue:{ farmerCommission:374400, transporterFees:599040, total:973440 },
    monthly:[
      {m:'May',paid:1840000,fee:148000},{m:'Jun',paid:2480000,fee:198400},{m:'Jul',paid:2190000,fee:175200},
      {m:'Aug',paid:3180000,fee:254400},{m:'Sep',paid:2940000,fee:235200},{m:'Oct',paid:3720000,fee:297600},
    ],
  }});
});

// ─── KYC / VERIFICATION QUEUE ───────────────────────────────────────
const KYC_QUEUE = [
  { _id:'k1', userId:'u10', userName:'Emeka Obi (New Farmer)', userEmail:'emeka.new@gmail.com', userRole:'farmer', userPhone:'0811234000', joinedAt:'2024-10-14', docs:[{type:'NIN',number:'12345678901',status:'submitted'},{type:'CAC',number:'RC-1234567',status:'submitted'},{type:'farm_photo',status:'submitted'}], riskScore:12, status:'pending', priority:'normal', notes:'' },
  { _id:'k2', userId:'u11', userName:'SpiceWorld Export Ltd', userEmail:'kyc@spiceworld.ng', userRole:'buyer', joinedAt:'2024-10-13', docs:[{type:'CAC',number:'RC-9876543',status:'submitted'},{type:'TIN',number:'TIN-4481',status:'submitted'},{type:'bank_statement',status:'submitted'}], riskScore:8, status:'under_review', priority:'high', notes:'Export buyer — may need NEPC cert', assignedTo:'Admin Charles' },
  { _id:'k3', userId:'u12', userName:'Swift Cargo Nigeria', userEmail:'ops@swiftcargo.ng', userRole:'transporter', joinedAt:'2024-10-15', docs:[{type:'vehicle_reg',status:'submitted'},{type:'driver_license',status:'submitted'},{type:'insurance',status:'submitted'}], riskScore:15, status:'pending', priority:'normal', notes:'' },
  { _id:'k4', userId:'u13', userName:'Amina Hassan', userEmail:'amina@farmng.com', userRole:'farmer', joinedAt:'2024-10-11', docs:[{type:'NIN',status:'submitted'},{type:'farm_photo',status:'submitted'}], riskScore:5, status:'approved', priority:'normal', approvedAt:'2024-10-13', approvedBy:'Admin Charles' },
];
router.get('/kyc/queue', async (req,res) => {
  try {
    const { status, role } = req.query;
    let queue = KYC_QUEUE;
    if (status) queue = queue.filter(k=>k.status===status);
    if (role) queue = queue.filter(k=>k.userRole===role);
    res.json({ status:'success', data:{ queue, stats:{ pending:KYC_QUEUE.filter(k=>k.status==='pending').length, underReview:KYC_QUEUE.filter(k=>k.status==='under_review').length, approved:KYC_QUEUE.filter(k=>k.status==='approved').length }}});
  } catch(e){ res.status(500).json({ status:'error', message:e.message }); }
});
router.patch('/kyc/:id/approve', async (req,res) => {
  try {
    const item = KYC_QUEUE.find(k=>k._id===req.params.id);
    if (item) { item.status='approved'; item.approvedAt=new Date(); item.approvedBy=req.user.name; }
    res.json({ status:'success', data:{ id:req.params.id, status:'approved', approvedAt:new Date(), approvedBy:req.user.name }});
  } catch(e){ res.status(500).json({ status:'error', message:e.message }); }
});
router.patch('/kyc/:id/reject', (req,res) => {
  const { reason, requestMoreDocs } = req.body;
  res.json({ status:'success', data:{ id:req.params.id, status:'rejected', reason, requestMoreDocs, rejectedAt:new Date() }});
});
router.patch('/kyc/:id/assign', (req,res) => {
  res.json({ status:'success', data:{ id:req.params.id, assignedTo:req.user.name, assignedAt:new Date() }});
});

// ─── PLATFORM CONFIG ────────────────────────────────────────────────
let PLATFORM_CONFIG = {
  fees:{ farmerCommission:3, transporterFee:8, vatRate:7.5, minOrderNGN:5000 },
  marketplace:{ productApprovalRequired:true, autoApproveVerified:false, maxNegotiationRounds:5, offerExpiryHours:48, maxProductImages:8 },
  disputes:{ sla:{ critical:4, high:24, medium:72, low:168 }, autoEscalateAfterHours:72 },
  payments:{ escrowEnabled:true, payoutDelayDays:3, gateways:['paystack','flutterwave','bank_transfer','ussd'], minPayoutNGN:10000 },
  notifications:{ emailEnabled:true, smsEnabled:true, pushEnabled:false },
  limits:{ maxOrderItemsPerOrder:50, maxProductsPerFarmer:200, maxActiveBidsPerTransporter:10 },
};
router.get('/platform-config', (req,res) => res.json({ status:'success', data:{ config:PLATFORM_CONFIG }}));
router.patch('/platform-config', (req,res) => {
  const { section, updates } = req.body;
  if (section && PLATFORM_CONFIG[section]) { PLATFORM_CONFIG[section] = { ...PLATFORM_CONFIG[section], ...updates }; }
  else { PLATFORM_CONFIG = { ...PLATFORM_CONFIG, ...req.body }; }
  res.json({ status:'success', data:{ config:PLATFORM_CONFIG, updatedAt:new Date(), updatedBy:req.user.name }});
});
router.post('/platform-config/maintenance', (req,res) => {
  const { enable, message } = req.body;
  PLATFORM_CONFIG.maintenance = { enabled:enable, message:message||'Maintenance in progress', updatedAt:new Date() };
  res.json({ status:'success', data:{ maintenance:PLATFORM_CONFIG.maintenance }});
});

// ─── NOTIFICATION / BROADCAST CENTER ───────────────────────────────
const BROADCASTS = [
  { _id:'b1', title:'Platform Maintenance — Oct 20', message:'Scheduled maintenance Oct 20, 2-6AM WAT. Platform unavailable during this window.', targetRoles:['farmer','buyer','transporter'], channel:'email', status:'sent', sentAt:'2024-10-15T09:00Z', recipients:2419, openRate:68, createdBy:'Admin Charles' },
  { _id:'b2', title:'New Feature: Price Negotiation', message:'Buyers can now negotiate prices! Look for the 💬 button on listings.', targetRoles:['buyer'], channel:'email', status:'sent', sentAt:'2024-10-01T10:00Z', recipients:842, openRate:72, createdBy:'Admin Charles' },
  { _id:'b3', title:'Q4 Transport Rate Notice', message:'Due to fuel price increases, transport rates have been adjusted. New minimum bid floor: ₦15,000.', targetRoles:['transporter'], channel:'sms', status:'sent', sentAt:'2024-09-28T14:00Z', recipients:317, openRate:91, createdBy:'System' },
  { _id:'b4', title:'Harvest Season: Stock Up Your Listings', message:'Update your product listings and stock levels to capture maximum Q4 sales.', targetRoles:['farmer'], channel:'push', status:'draft', sentAt:null, recipients:0, openRate:0, createdBy:'Admin Charles' },
];
router.get('/notification-center', (req,res) => {
  const { status, channel } = req.query;
  let broadcasts = BROADCASTS;
  if (status) broadcasts = broadcasts.filter(b=>b.status===status);
  if (channel) broadcasts = broadcasts.filter(b=>b.channel===channel);
  res.json({ status:'success', data:{ broadcasts, stats:{ sent:BROADCASTS.filter(b=>b.status==='sent').length, draft:BROADCASTS.filter(b=>b.status==='draft').length, totalReached:2419 }}});
});
router.post('/notification-center', (req,res) => {
  const broadcast = { _id:`b${Date.now()}`, ...req.body, status:'draft', sentAt:null, recipients:0, openRate:0, createdBy:req.user.name, createdAt:new Date() };
  res.status(201).json({ status:'success', data:{ broadcast }});
});
router.post('/notification-center/:id/send', (req,res) => {
  const item = BROADCASTS.find(b=>b._id===req.params.id);
  const targetRoles = req.body.targetRoles || item?.targetRoles || ['farmer','buyer','transporter'];
  const est = targetRoles.reduce((s,r)=>s+(r==='farmer'?1248:r==='buyer'?842:317),0);
  res.json({ status:'success', data:{ id:req.params.id, status:'sent', sentAt:new Date(), estimatedRecipients:est }});
});
router.delete('/notification-center/:id', (req,res) => res.json({ status:'success', message:'Broadcast deleted' }));

module.exports = router;
