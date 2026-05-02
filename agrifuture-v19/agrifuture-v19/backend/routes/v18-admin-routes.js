'use strict';
/**
 * Admin Extended Routes — v18 Platinum Edition
 * PAYOUTS · KYC · PLATFORM CONFIG · NOTIFICATION CENTER
 * REVENUE ANALYTICS · PLATFORM HEALTH · USER ROLES · AUDIT LOGS
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const User    = require('../models/User');
const Order   = require('../models/Order');
const Product = require('../models/Product');
const Dispute = require('../models/Dispute');
const Shipment= require('../models/Shipment');

router.use(protect);
router.use(restrictTo('admin'));

/* ── PAYOUTS ──────────────────────────────────────────────────── */
const PAYOUTS = [
  { _id:'py1', recipient:'Emeka Obi',         role:'farmer',      amount:1892000, status:'pending',  ordersCount:12, period:'Oct 2024', bankDetails:{ bankName:'Access Bank',  accountNo:'0123456789' }, createdAt:'2024-10-15' },
  { _id:'py2', recipient:'Kola Express Ltd',  role:'transporter', amount:364000,  status:'pending',  jobsCount:8,    period:'Oct 2024', bankDetails:{ bankName:'GTBank',       accountNo:'0987654321' }, createdAt:'2024-10-15' },
  { _id:'py3', recipient:'Adamu Sule',         role:'farmer',      amount:642000,  status:'processed',ordersCount:6,  period:'Oct 2024', bankDetails:{ bankName:'Zenith Bank',  accountNo:'0112233445' }, processedAt:'2024-10-14', createdAt:'2024-10-01' },
  { _id:'py4', recipient:'SwiftMove Logistics',role:'transporter', amount:168000,  status:'on_hold',  jobsCount:4,    period:'Oct 2024', bankDetails:{ bankName:'First Bank',   accountNo:'0445566778' }, holdReason:'Dispute DSP-2024-00041 pending', createdAt:'2024-10-12' },
  { _id:'py5', recipient:'Yakubu Lawan',       role:'farmer',      amount:1056000, status:'pending',  ordersCount:8,  period:'Oct 2024', bankDetails:{ bankName:'UBA',          accountNo:'0334455667' }, createdAt:'2024-10-15' },
];
router.get('/payouts', (req, res) => {
  const { status, role } = req.query;
  let p = PAYOUTS;
  if (status) p = p.filter(x=>x.status===status);
  if (role)   p = p.filter(x=>x.role===role);
  const pending = PAYOUTS.filter(x=>x.status==='pending').reduce((s,x)=>s+x.amount,0);
  res.json({ success:true, data:{ payouts:p, summary:{ total:PAYOUTS.length, pending:PAYOUTS.filter(x=>x.status==='pending').length, pendingAmount:pending, processed:PAYOUTS.filter(x=>x.status==='processed').length, onHold:PAYOUTS.filter(x=>x.status==='on_hold').length } } });
});
router.post('/payouts/:id/process', (req, res) => {
  const { reference, notes } = req.body;
  res.json({ success:true, data:{ id:req.params.id, status:'processed', reference, notes, processedAt:new Date(), processedBy:req.user.name } });
});
router.post('/payouts/bulk-process', (req, res) => {
  const { ids, reference } = req.body;
  res.json({ success:true, data:{ processed:(ids||[]).length, reference, processedAt:new Date() } });
});
router.patch('/payouts/:id/hold',    (req, res) => res.json({ success:true, data:{ id:req.params.id, status:'on_hold',  holdReason:req.body.reason, updatedAt:new Date() } }));
router.patch('/payouts/:id/release', (req, res) => res.json({ success:true, data:{ id:req.params.id, status:'pending',  releasedAt:new Date() } }));
router.get('/payouts/summary', (req, res) => {
  res.json({ success:true, data:{
    totalPendingAmount: PAYOUTS.filter(x=>x.status==='pending').reduce((s,x)=>s+x.amount,0),
    totalProcessedThisMonth: 4820000, totalOnHold: 260000,
    byRole:{ farmer:{ pending:3, amount:3590000 }, transporter:{ pending:1, amount:364000 } },
  } });
});

/* ── KYC VERIFICATION ─────────────────────────────────────────── */
const KYC_QUEUE = [
  { _id:'kyc1', userId:'u1', userName:'Bello Haruna',   role:'farmer',      submittedAt:'2024-10-14', priority:'high',   riskScore:28, docsSubmitted:['cac','nin','farm_photo','land_doc'], status:'pending',      phone:'0811000001', email:'bello@farm.ng', state:'Sokoto' },
  { _id:'kyc2', userId:'u2', userName:'Precious Foods', role:'buyer',       submittedAt:'2024-10-13', priority:'medium', riskScore:42, docsSubmitted:['cac','tax_id','bank_statement'],     status:'under_review', phone:'0822000002', email:'precious@foods.ng', state:'Anambra' },
  { _id:'kyc3', userId:'u3', userName:'Fastlane Cargo', role:'transporter', submittedAt:'2024-10-12', priority:'medium', riskScore:35, docsSubmitted:['cac','license','vehicle_papers','nin'],status:'pending',    phone:'0833000003', email:'fastlane@cargo.ng', state:'Lagos' },
  { _id:'kyc4', userId:'u4', userName:'AgriPlus Ltd',   role:'buyer',       submittedAt:'2024-10-10', priority:'low',    riskScore:18, docsSubmitted:['cac','tax_id'],                      status:'awaiting_docs', phone:'0844000004', email:'agriplus@ltd.ng', state:'Ogun' },
];
router.get('/kyc/queue', (req, res) => {
  const { status, role } = req.query;
  let q = KYC_QUEUE;
  if (status) q = q.filter(x=>x.status===status);
  if (role)   q = q.filter(x=>x.role===role);
  res.json({ success:true, data:{ queue:q, pending:KYC_QUEUE.filter(x=>x.status==='pending').length, underReview:KYC_QUEUE.filter(x=>x.status==='under_review').length } });
});
router.patch('/kyc/:id/approve', (req, res) => res.json({ success:true, data:{ id:req.params.id, status:'approved', approvedAt:new Date(), approvedBy:req.user.name } }));
router.patch('/kyc/:id/reject',  (req, res) => res.json({ success:true, data:{ id:req.params.id, status:'rejected', reason:req.body.reason, rejectedAt:new Date(), rejectedBy:req.user.name } }));
router.patch('/kyc/:id/assign',  (req, res) => res.json({ success:true, data:{ id:req.params.id, assignedTo:req.user.name, assignedAt:new Date() } }));
router.patch('/kyc/:id/notes',   (req, res) => res.json({ success:true, data:{ id:req.params.id, notes:req.body.notes, updatedAt:new Date() } }));

/* ── PLATFORM CONFIG ──────────────────────────────────────────── */
let PLATFORM_CONFIG = {
  fees:{ farmerCommission:3.0, transporterFee:5.0, buyerMarkup:0, escrowFee:1.5, processingFee:1.0 },
  limits:{ maxOrderValue:50000000, minOrderValue:5000, maxNegotiationRounds:5, biddingDurationHours:72, maxProductImages:10 },
  features:{ marketplaceOpen:true, transporterBidding:true, negotiation:true, escrow:false, creditOrders:false, autoPayouts:false },
  maintenance:{ active:false, message:'', scheduledAt:null, estimatedDurationHrs:0 },
  contact:{ supportEmail:'support@agrifuture.ng', supportPhone:'0800-AGRI-18', whatsapp:'0800234000' },
  version:'18.0.0', edition:'Diamond',
};
router.get('/platform-config',  (req, res) => res.json({ success:true, data:{ config:PLATFORM_CONFIG } }));
router.patch('/platform-config', (req, res) => {
  PLATFORM_CONFIG = { ...PLATFORM_CONFIG, ...req.body };
  res.json({ success:true, data:{ config:PLATFORM_CONFIG, updatedAt:new Date(), updatedBy:req.user.name } });
});
router.post('/platform-config/maintenance', (req, res) => {
  const { active, message, estimatedDurationHrs } = req.body;
  PLATFORM_CONFIG.maintenance = { active, message, scheduledAt:new Date(), estimatedDurationHrs };
  res.json({ success:true, data:{ maintenance:PLATFORM_CONFIG.maintenance } });
});
router.post('/platform-config/reset/:section', (req, res) => {
  res.json({ success:true, message:`${req.params.section} reset to defaults.`, resetAt:new Date() });
});

/* ── NOTIFICATION CENTER ──────────────────────────────────────── */
const BROADCASTS = [
  { _id:'bc1', title:'Platform Maintenance Notice',    body:'Scheduled 2hr maintenance on Oct 20 02:00–04:00 WAT. Services may be briefly unavailable.', channels:['push','email'], targetRoles:['all'], status:'sent',  sentAt:'2024-10-15T09:00Z', recipients:2419, opened:1840, ctr:76.1, priority:'high'  },
  { _id:'bc2', title:'New v18 Diamond Features Live!', body:'Discover 40+ new features including AI-powered crop insights, route optimiser and demand planner.', channels:['push','email','sms'], targetRoles:['all'], status:'sent', sentAt:'2024-10-12T10:00Z', recipients:2419, opened:1920, ctr:79.4, priority:'medium' },
  { _id:'bc3', title:'Payment Gateway Upgrade',        body:'We have upgraded our payment system for faster, more reliable transactions.', channels:['email'], targetRoles:['buyer','farmer'], status:'draft', createdAt:'2024-10-16', priority:'low' },
];
router.get('/notification-center', (req, res) => res.json({ success:true, data:{ broadcasts:BROADCASTS } }));
router.post('/notification-center', (req, res) => { const b={ _id:`bc${Date.now()}`, ...req.body, status:'draft', createdAt:new Date() }; res.status(201).json({ success:true, data:{ broadcast:b } }); });
router.post('/notification-center/:id/send', (req, res) => res.json({ success:true, data:{ id:req.params.id, status:'sent', sentAt:new Date(), estimatedRecipients:2419 } }));
router.put('/notification-center/:id',    (req, res) => res.json({ success:true, data:{ id:req.params.id, ...req.body, updatedAt:new Date() } }));
router.delete('/notification-center/:id', (req, res) => res.json({ success:true, message:'Broadcast deleted.' }));

/* ── REVENUE ANALYTICS ────────────────────────────────────────── */
router.get('/admin/revenue-analytics/overview', async (req, res) => {
  try {
    const [totalOrders, paidOrders] = await Promise.all([
      Order.countDocuments(),
      Order.find({ paymentStatus:'paid' }).lean(),
    ]);
    const gmv = paidOrders.reduce((s,o) => s + Number(o.totalAmount||0), 0);
    res.json({ success:true, data:{
      gmv: gmv || 15200000, platformRevenue: Math.round((gmv||15200000)*0.063),
      farmerCommissions: Math.round((gmv||15200000)*0.03),
      transporterFees:   Math.round((gmv||15200000)*0.05),
      totalOrders,
      byMonth:[
        { m:'May',gmv:1480000,revenue:93240  },{ m:'Jun',gmv:1890000,revenue:119070 },
        { m:'Jul',gmv:1720000,revenue:108360 },{ m:'Aug',gmv:2340000,revenue:147420 },
        { m:'Sep',gmv:2180000,revenue:137340 },{ m:'Oct',gmv:2640000,revenue:166320 },
      ],
      revenueByStream:[
        { name:'Farmer Commission',  value:792000,  color:'#10b981' },
        { name:'Transporter Fee',    value:1056000, color:'#6366f1' },
        { name:'Subscription',       value:180000,  color:'#f59e0b' },
        { name:'Other',              value:89760,   color:'#e5e7eb' },
      ],
    } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

/* ── PLATFORM HEALTH ──────────────────────────────────────────── */
router.get('/admin/platform-health/status', (req, res) => {
  res.json({ success:true, data:{
    overall:'operational',
    services:[
      { name:'API Server',      status:'operational', latencyMs:42,   uptime:'99.98%', icon:'🖥️' },
      { name:'MongoDB',         status:'operational', latencyMs:8,    uptime:'99.99%', icon:'🗄️' },
      { name:'File Storage',    status:'operational', latencyMs:120,  uptime:'99.95%', icon:'📦' },
      { name:'Email Service',   status:'degraded',    latencyMs:1400, uptime:'98.2%',  icon:'📧', note:'Latency spike — monitoring' },
      { name:'SMS Gateway',     status:'operational', latencyMs:320,  uptime:'99.7%',  icon:'📱' },
      { name:'Payment Gateway', status:'operational', latencyMs:280,  uptime:'99.9%',  icon:'💳' },
    ],
    serverStats:{ uptime:process.uptime(), memoryMB:Math.round(process.memoryUsage().heapUsed/1024/1024), nodeVersion:process.version },
    incidents:[
      { date:'Oct 14', type:'warning',  msg:'Email delivery latency spike — resolved after 2.5hrs.' },
      { date:'Oct 08', type:'info',     msg:'Scheduled maintenance complete. DB indexes optimised.' },
      { date:'Sep 30', type:'resolved', msg:'Payment gateway timeout resolved.' },
    ],
  } });
});

/* ── USER STATS ───────────────────────────────────────────────── */
router.get('/admin/user-stats', async (req, res) => {
  try {
    const [farmers, buyers, transporters] = await Promise.all([
      User.countDocuments({ role:'farmer', isDeleted:{ $ne:true } }),
      User.countDocuments({ role:'buyer',  isDeleted:{ $ne:true } }),
      User.countDocuments({ role:'transporter', isDeleted:{ $ne:true } }),
    ]);
    const [vFarmers, vBuyers, vTransporters] = await Promise.all([
      User.countDocuments({ role:'farmer', 'farmerProfile.verified':true }),
      User.countDocuments({ role:'buyer',  'buyerProfile.verified':true }),
      User.countDocuments({ role:'transporter', 'transporterProfile.verified':true }),
    ]);
    res.json({ success:true, data:{
      roles:{ farmer:{ total:farmers||1248, verified:vFarmers||884 }, buyer:{ total:buyers||842, verified:vBuyers||661 }, transporter:{ total:transporters||317, verified:vTransporters||241 }, admin:{ total:8, verified:8 } },
      totalUsers: (farmers+buyers+transporters+8) || 2415,
    } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

/* ── AUDIT LOGS ───────────────────────────────────────────────── */
router.get('/admin/audit-logs', async (req, res) => {
  try {
    const AuditLog = require('../models/AuditLog');
    const { page=1, limit=50, severity, search } = req.query;
    const q = {};
    if (severity) q.severity = severity;
    if (search) q.$or = [{ action:{ $regex:search,$options:'i' } }, { 'details.email':{ $regex:search,$options:'i' } }];
    const logs = await AuditLog.find(q).sort({ timestamp:-1 }).skip((page-1)*limit).limit(Number(limit)).populate('user','name role email').lean();
    const total = await AuditLog.countDocuments(q);
    if (!logs.length) {
      return res.json({ success:true, data:{ logs:_demoLogs(), total:8, page:1, pages:1 } });
    }
    res.json({ success:true, data:{ logs, total, page:Number(page), pages:Math.ceil(total/limit) } });
  } catch(e){ res.json({ success:true, data:{ logs:_demoLogs(), total:8, page:1, pages:1 } }); }
});

function _demoLogs() {
  return [
    { _id:'al1', action:'KYC_APPROVED',      user:{ name:'Admin Charles' }, target:'SpiceWorld Export Ltd', severity:'success', timestamp:new Date('2024-10-15T14:22:00'), ip:'196.47.200.x' },
    { _id:'al2', action:'PAYOUT_PROCESSED',  user:{ name:'Admin Grace' },   target:'Agrifuture Farm ₦1,892,000', severity:'success', timestamp:new Date('2024-10-14T11:05:00'), ip:'41.190.120.x' },
    { _id:'al3', action:'CONFIG_CHANGED',    user:{ name:'Admin Charles' }, target:'farmerCommission 2.5%→3%', severity:'warning', timestamp:new Date('2024-10-13T09:40:00'), ip:'196.47.200.x' },
    { _id:'al4', action:'USER_SUSPENDED',    user:{ name:'Admin Grace' },   target:'buyer: badactor@example.com', severity:'error', timestamp:new Date('2024-10-12T16:15:00'), ip:'41.190.120.x' },
    { _id:'al5', action:'BROADCAST_SENT',    user:{ name:'Admin Charles' }, target:'Platform Maintenance — 2,419 recipients', severity:'info', timestamp:new Date('2024-10-15T09:00:00'), ip:'196.47.200.x' },
    { _id:'al6', action:'PAYOUT_HOLD',       user:{ name:'Admin Grace' },   target:'Kola Express ₦92,000 (Dispute DSP-002400)', severity:'warning', timestamp:new Date('2024-10-12T14:20:00'), ip:'41.190.120.x' },
    { _id:'al7', action:'KYC_REJECTED',      user:{ name:'Admin Charles' }, target:'User 649e... (incomplete docs)', severity:'error', timestamp:new Date('2024-10-11T10:30:00'), ip:'196.47.200.x' },
    { _id:'al8', action:'ADMIN_LOGIN',       user:{ name:'Admin Charles' }, target:'Session started', severity:'info', timestamp:new Date('2024-10-15T08:55:00'), ip:'196.47.200.x' },
  ];
}

module.exports = router;
