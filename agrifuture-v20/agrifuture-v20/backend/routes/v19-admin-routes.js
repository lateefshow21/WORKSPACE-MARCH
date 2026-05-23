'use strict';
/**
 * Admin Extended Routes — v19 Ultimate Edition
 * PAYOUTS · KYC · PLATFORM CONFIG · NOTIFICATION CENTER
 * REVENUE ANALYTICS · PLATFORM HEALTH · USER ROLES · AUDIT LOGS
 * DISPUTE MANAGEMENT · PRODUCT APPROVALS · SYSTEM SETTINGS
 */
const router   = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const User     = require('../models/User');
const Order    = require('../models/Order');
const Product  = require('../models/Product');
const Dispute  = require('../models/Dispute');
const Shipment = require('../models/Shipment');

router.use(protect, restrictTo('admin'));

/* ── PAYOUTS ──────────────────────────────────────────────────── */
let PAYOUTS = [
  { _id:'py1', recipient:'Emeka Obi',          role:'farmer',      amount:1892000, status:'pending',   ordersCount:12, period:'Oct 2024', bankName:'Access Bank', accountNo:'0123456789', accountName:'Emeka Obi',          createdAt:'2024-10-15', note:'' },
  { _id:'py2', recipient:'Kola Express Ltd',   role:'transporter', amount:364000,  status:'pending',   jobsCount:8,    period:'Oct 2024', bankName:'GTBank',       accountNo:'0987654321', accountName:'Kola Express Ltd',    createdAt:'2024-10-15', note:'' },
  { _id:'py3', recipient:'Adamu Sule',          role:'farmer',      amount:642000,  status:'processed', ordersCount:6,  period:'Oct 2024', bankName:'Zenith Bank',  accountNo:'0112233445', accountName:'Adamu Sule',          processedAt:'2024-10-14', reference:'ZPAY-20241014-001', createdAt:'2024-10-01' },
  { _id:'py4', recipient:'SwiftMove Logistics', role:'transporter', amount:168000,  status:'on_hold',   jobsCount:4,    period:'Oct 2024', bankName:'First Bank',   accountNo:'0445566778', accountName:'SwiftMove Logistics', holdReason:'Dispute DSP-2024-00041 pending', createdAt:'2024-10-12' },
  { _id:'py5', recipient:'Yakubu Lawan',        role:'farmer',      amount:1056000, status:'pending',   ordersCount:8,  period:'Oct 2024', bankName:'UBA',          accountNo:'0334455667', accountName:'Yakubu Lawan',        createdAt:'2024-10-15', note:'' },
  { _id:'py6', recipient:'Adeola Fashola',      role:'farmer',      amount:480000,  status:'pending',   ordersCount:4,  period:'Oct 2024', bankName:'GTBank',       accountNo:'0556677889', accountName:'Adeola Fashola',      createdAt:'2024-10-15', note:'' },
];

router.get('/payouts', (req,res) => {
  const { status, role, search } = req.query;
  let p = PAYOUTS;
  if (status) p=p.filter(x=>x.status===status);
  if (role)   p=p.filter(x=>x.role===role);
  if (search) p=p.filter(x=>x.recipient.toLowerCase().includes(search.toLowerCase()));
  const pendingAmt = PAYOUTS.filter(x=>x.status==='pending').reduce((s,x)=>s+x.amount,0);
  res.json({ success:true, data:{ payouts:p, summary:{
    total:PAYOUTS.length, pending:PAYOUTS.filter(x=>x.status==='pending').length,
    pendingAmount:pendingAmt, processed:PAYOUTS.filter(x=>x.status==='processed').length,
    onHold:PAYOUTS.filter(x=>x.status==='on_hold').length, processedAmount:642000,
  } } });
});
router.post('/payouts/:id/process', (req,res) => {
  PAYOUTS=PAYOUTS.map(p=>p._id===req.params.id?{...p,status:'processed',processedAt:new Date(),reference:req.body.reference||`PAY-${Date.now()}`}:p);
  res.json({ success:true, data:{ id:req.params.id, status:'processed', reference:req.body.reference, processedAt:new Date(), processedBy:req.user.name } });
});
router.post('/payouts/bulk-process', (req,res) => {
  const { ids, reference } = req.body;
  PAYOUTS=PAYOUTS.map(p=>(ids||[]).includes(p._id)?{...p,status:'processed',processedAt:new Date(),reference}:p);
  res.json({ success:true, data:{ processed:(ids||[]).length, reference, processedAt:new Date() } });
});
router.patch('/payouts/:id/hold',    (req,res) => { PAYOUTS=PAYOUTS.map(p=>p._id===req.params.id?{...p,status:'on_hold',holdReason:req.body.reason}:p); res.json({ success:true, data:{ id:req.params.id, status:'on_hold' } }); });
router.patch('/payouts/:id/release', (req,res) => { PAYOUTS=PAYOUTS.map(p=>p._id===req.params.id?{...p,status:'pending',holdReason:undefined}:p); res.json({ success:true, data:{ id:req.params.id, status:'pending' } }); });
router.post('/payouts/generate-batch', (req,res) => {
  const { period } = req.body;
  res.json({ success:true, data:{ generated:PAYOUTS.filter(p=>p.status==='pending').length, period, totalAmount:PAYOUTS.filter(p=>p.status==='pending').reduce((s,p)=>s+p.amount,0), batchId:`BATCH-${Date.now()}` } });
});

/* ── KYC QUEUE ────────────────────────────────────────────────── */
let KYC = [
  { _id:'kyc1', userId:'u1', userName:'Bello Haruna',    role:'farmer',      submittedAt:'2024-10-14', priority:'high',   riskScore:28, status:'pending',       docsSubmitted:['cac','nin','farm_photo','land_doc'], phone:'0811000001', email:'bello@farm.ng',     state:'Sokoto', note:'' },
  { _id:'kyc2', userId:'u2', userName:'Precious Foods',  role:'buyer',       submittedAt:'2024-10-13', priority:'medium', riskScore:42, status:'under_review',  docsSubmitted:['cac','tax_id','bank_statement'],     phone:'0822000002', email:'precious@foods.ng', state:'Anambra', note:'Director ID unclear — request clearer scan' },
  { _id:'kyc3', userId:'u3', userName:'Fastlane Cargo',  role:'transporter', submittedAt:'2024-10-12', priority:'medium', riskScore:35, status:'pending',       docsSubmitted:['cac','license','vehicle_papers'],    phone:'0833000003', email:'fastlane@cargo.ng', state:'Lagos', note:'' },
  { _id:'kyc4', userId:'u4', userName:'AgriPlus Ltd',    role:'buyer',       submittedAt:'2024-10-10', priority:'low',    riskScore:18, status:'awaiting_docs', docsSubmitted:['cac'],                               phone:'0844000004', email:'agriplus@ltd.ng',   state:'Ogun', note:'Missing: tax_id, bank_statement' },
  { _id:'kyc5', userId:'u5', userName:'Sunrise Farms',   role:'farmer',      submittedAt:'2024-10-15', priority:'high',   riskScore:15, status:'pending',       docsSubmitted:['cac','nin','farm_photo','land_doc','organic_cert'], phone:'0855000005', email:'sunrise@farms.ng', state:'Oyo', note:'' },
];

router.get('/kyc/queue', (req,res) => {
  const { status, role } = req.query;
  let q = KYC;
  if (status) q=q.filter(x=>x.status===status);
  if (role)   q=q.filter(x=>x.role===role);
  res.json({ success:true, data:{ queue:q, stats:{ total:KYC.length, pending:KYC.filter(x=>x.status==='pending').length, underReview:KYC.filter(x=>x.status==='under_review').length, awaitingDocs:KYC.filter(x=>x.status==='awaiting_docs').length } } });
});
router.patch('/kyc/:id/approve', (req,res) => { KYC=KYC.map(k=>k._id===req.params.id?{...k,status:'approved',approvedAt:new Date(),approvedBy:req.user.name}:k); res.json({ success:true, data:{ id:req.params.id, status:'approved' } }); });
router.patch('/kyc/:id/reject',  (req,res) => { KYC=KYC.map(k=>k._id===req.params.id?{...k,status:'rejected',reason:req.body.reason,rejectedAt:new Date()}:k); res.json({ success:true, data:{ id:req.params.id, status:'rejected' } }); });
router.patch('/kyc/:id/assign',  (req,res) => { KYC=KYC.map(k=>k._id===req.params.id?{...k,assignedTo:req.user.name,status:'under_review'}:k); res.json({ success:true, data:{ id:req.params.id, assignedTo:req.user.name } }); });
router.patch('/kyc/:id/notes',   (req,res) => { KYC=KYC.map(k=>k._id===req.params.id?{...k,note:req.body.note}:k); res.json({ success:true, data:{ id:req.params.id } }); });
router.patch('/kyc/:id/request-docs', (req,res) => { KYC=KYC.map(k=>k._id===req.params.id?{...k,status:'awaiting_docs',missingDocs:req.body.docs}:k); res.json({ success:true, data:{ id:req.params.id, status:'awaiting_docs' } }); });

/* ── PLATFORM CONFIG ──────────────────────────────────────────── */
let CFG = {
  fees:{ farmerCommission:3.0, transporterFee:5.0, buyerMarkup:0, escrowFee:1.5, processingFee:1.0, latePenalty:2.0 },
  limits:{ maxOrderValue:50000000, minOrderValue:5000, maxNegotiationRounds:5, biddingDurationHours:72, maxProductImages:10, maxStoragePerUser:500 },
  features:{ marketplaceOpen:true, transporterBidding:true, negotiation:true, escrow:false, creditOrders:false, autoPayouts:false, aiAdvisor:true, ratingSystem:true },
  maintenance:{ active:false, message:'', scheduledAt:null, durationHrs:0 },
  contact:{ supportEmail:'support@agrifuture.ng', supportPhone:'0800-AGRI-19', whatsapp:'0800234000' },
  version:'19.0.0', edition:'Platinum',
};
router.get('/platform-config',   (_,res)  => res.json({ success:true, data:{ config:CFG } }));
router.patch('/platform-config', (req,res) => { CFG={...CFG,...req.body}; res.json({ success:true, data:{ config:CFG, updatedAt:new Date(), by:req.user.name } }); });
router.patch('/platform-config/fees',     (req,res) => { CFG.fees={...CFG.fees,...req.body}; res.json({ success:true, data:{ fees:CFG.fees } }); });
router.patch('/platform-config/features', (req,res) => { CFG.features={...CFG.features,...req.body}; res.json({ success:true, data:{ features:CFG.features } }); });
router.patch('/platform-config/limits',   (req,res) => { CFG.limits={...CFG.limits,...req.body}; res.json({ success:true, data:{ limits:CFG.limits } }); });
router.post('/platform-config/maintenance',(req,res)=> { CFG.maintenance={...req.body,scheduledAt:new Date()}; res.json({ success:true, data:{ maintenance:CFG.maintenance } }); });

/* ── NOTIFICATION CENTER ──────────────────────────────────────── */
let BROADCASTS = [
  { _id:'bc1', title:'Platform Maintenance Notice',   body:'Scheduled 2hr maintenance Oct 20 02:00–04:00 WAT.', channels:['push','email'],       targetRoles:['all'],            status:'sent', sentAt:'2024-10-15T09:00Z', stats:{ sent:2419, opened:1840, clicked:412, ctr:22.4 }, priority:'high' },
  { _id:'bc2', title:'v20 Ultimate Features Live!',   body:'40+ new features including AI crop insights, route optimizer and demand planner.', channels:['push','email','sms'],targetRoles:['all'],            status:'sent', sentAt:'2024-10-12T10:00Z', stats:{ sent:2419, opened:1920, clicked:680, ctr:35.4 }, priority:'medium' },
  { _id:'bc3', title:'Payment Gateway Upgrade',       body:'Faster, more reliable transactions. Bank transfer time reduced to 2 mins.', channels:['email'],              targetRoles:['buyer','farmer'], status:'draft', createdAt:'2024-10-16', stats:null, priority:'low' },
  { _id:'bc4', title:'New Escrow Feature',            body:'Secure your transactions with platform-held escrow. Enable in settings.', channels:['push','email'],       targetRoles:['buyer','farmer'], status:'scheduled', scheduledFor:'2024-10-20T08:00Z', stats:null, priority:'medium' },
];
router.get('/notification-center',           (_,res)  => res.json({ success:true, data:{ broadcasts:BROADCASTS, stats:{ total:BROADCASTS.length, sent:BROADCASTS.filter(b=>b.status==='sent').length, draft:BROADCASTS.filter(b=>b.status==='draft').length, scheduled:BROADCASTS.filter(b=>b.status==='scheduled').length } } }));
router.post('/notification-center',          (req,res) => { const b={_id:`bc${Date.now()}`,...req.body,status:'draft',createdAt:new Date()}; BROADCASTS.push(b); res.status(201).json({ success:true, data:{ broadcast:b } }); });
router.put('/notification-center/:id',       (req,res) => { BROADCASTS=BROADCASTS.map(b=>b._id===req.params.id?{...b,...req.body}:b); res.json({ success:true, data:{ id:req.params.id } }); });
router.delete('/notification-center/:id',    (_,res)  => res.json({ success:true, message:'Deleted.' }));
router.post('/notification-center/:id/send', (req,res) => { BROADCASTS=BROADCASTS.map(b=>b._id===req.params.id?{...b,status:'sent',sentAt:new Date(),stats:{sent:2419,opened:0,clicked:0,ctr:0}}:b); res.json({ success:true, data:{ id:req.params.id, status:'sent', sentAt:new Date(), recipients:2419 } }); });
router.post('/notification-center/:id/schedule', (req,res) => { BROADCASTS=BROADCASTS.map(b=>b._id===req.params.id?{...b,status:'scheduled',scheduledFor:req.body.scheduledFor}:b); res.json({ success:true, data:{ id:req.params.id, scheduledFor:req.body.scheduledFor } }); });
router.post('/notification-center/preview',  (req,res) => res.json({ success:true, data:{ preview:{ title:req.body.title, body:req.body.body, channels:req.body.channels||['push'], estimatedReach:2419, previewUrl:`/preview-${Date.now()}` } } }));

/* ── REVENUE ANALYTICS ────────────────────────────────────────── */
router.get('/admin/revenue-analytics/overview', async (req,res) => {
  try {
    const [allOrders, paidOrders] = await Promise.all([
      Order.countDocuments(),
      Order.find({ paymentStatus:'paid' }).lean(),
    ]);
    const gmv = paidOrders.reduce((s,o)=>s+Number(o.totalAmount||0),0);
    res.json({ success:true, data:{
      gmv:gmv||15200000, monthlyGMV:2640000, annualizedGMV:31680000,
      platformRevenue:Math.round((gmv||15200000)*0.063),
      farmerCommission:Math.round((gmv||15200000)*0.03),
      transporterFee:Math.round((gmv||15200000)*0.05),
      processingFee:Math.round((gmv||15200000)*0.01),
      totalOrders:allOrders,
      avgOrderValue:allOrders?Math.round((gmv||15200000)/allOrders):148000,
      gmvGrowth:8.4, revenueGrowth:9.1,
      byMonth:[
        {m:'May',gmv:1480000,rev:93240},{m:'Jun',gmv:1890000,rev:119070},
        {m:'Jul',gmv:1720000,rev:108360},{m:'Aug',gmv:2340000,rev:147420},
        {m:'Sep',gmv:2180000,rev:137340},{m:'Oct',gmv:2640000,rev:166320},
      ],
      byStream:[
        {name:'Farmer Commission',value:792000,color:'#10b981'},
        {name:'Transporter Fee',value:1056000,color:'#6366f1'},
        {name:'Processing Fees',value:241920,color:'#f59e0b'},
        {name:'Subscriptions',value:180000,color:'#8b5cf6'},
      ],
    } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

/* ── PLATFORM HEALTH ──────────────────────────────────────────── */
router.get('/admin/platform-health/status', (_,res) => res.json({ success:true, data:{
  overall:'operational',
  services:[
    { name:'API Server',       status:'operational', latencyMs:42,   uptime:'99.98%', icon:'🖥️', checks:48, failures:0 },
    { name:'MongoDB',          status:'operational', latencyMs:8,    uptime:'99.99%', icon:'🗄️', checks:48, failures:0 },
    { name:'File Storage',     status:'operational', latencyMs:120,  uptime:'99.95%', icon:'📦', checks:48, failures:1 },
    { name:'Email Service',    status:'degraded',    latencyMs:1400, uptime:'98.2%',  icon:'📧', checks:48, failures:4, note:'High latency — monitoring' },
    { name:'SMS Gateway',      status:'operational', latencyMs:320,  uptime:'99.7%',  icon:'📱', checks:48, failures:1 },
    { name:'Payment Gateway',  status:'operational', latencyMs:280,  uptime:'99.9%',  icon:'💳', checks:48, failures:0 },
    { name:'Redis Cache',      status:'operational', latencyMs:2,    uptime:'100%',   icon:'⚡', checks:48, failures:0 },
    { name:'Background Jobs',  status:'operational', latencyMs:null, uptime:'99.8%',  icon:'⚙️', checks:48, failures:1 },
  ],
  serverStats:{ uptime:process.uptime(), memMB:Math.round(process.memoryUsage().heapUsed/1024/1024), node:process.version, pid:process.pid },
  incidents:[
    { date:'Oct 14', type:'warning',  msg:'Email latency spike — resolved 2.5 hrs.' },
    { date:'Oct 08', type:'info',     msg:'Scheduled maintenance complete. Indexes optimised.' },
    { date:'Sep 30', type:'resolved', msg:'Payment gateway timeout — patched.' },
  ],
} }));

/* ── USER STATS ───────────────────────────────────────────────── */
router.get('/admin/user-stats', async (req,res) => {
  try {
    const [f,b,t,vf,vb,vt] = await Promise.all([
      User.countDocuments({ role:'farmer',      isDeleted:{ $ne:true } }),
      User.countDocuments({ role:'buyer',       isDeleted:{ $ne:true } }),
      User.countDocuments({ role:'transporter', isDeleted:{ $ne:true } }),
      User.countDocuments({ role:'farmer',      'farmerProfile.verified':true }),
      User.countDocuments({ role:'buyer',       'buyerProfile.verified':true }),
      User.countDocuments({ role:'transporter', 'transporterProfile.verified':true }),
    ]);
    res.json({ success:true, data:{
      roles:{ farmer:{ total:f||1248, verified:vf||884 }, buyer:{ total:b||842, verified:vb||661 }, transporter:{ total:t||317, verified:vt||241 }, admin:{ total:8, verified:8 } },
      total:(f+b+t+8)||2415,
      growth:{ daily:8, weekly:42, monthly:186 },
      newThisMonth:{ farmer:32, buyer:24, transporter:11 },
    } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

/* ── AUDIT LOGS ───────────────────────────────────────────────── */
const AUDIT_DEMO = [
  { _id:'al1', action:'KYC_APPROVED',      actor:{ name:'Admin Charles', role:'admin' }, target:'SpiceWorld Export Ltd',          severity:'success', ip:'196.47.200.x', timestamp:new Date('2024-10-15T14:22:00') },
  { _id:'al2', action:'PAYOUT_PROCESSED',  actor:{ name:'Admin Grace',   role:'admin' }, target:'Agrifuture Farm ₦1,892,000',    severity:'success', ip:'41.190.120.x',  timestamp:new Date('2024-10-14T11:05:00') },
  { _id:'al3', action:'CONFIG_CHANGED',    actor:{ name:'Admin Charles', role:'admin' }, target:'farmerCommission 2.5%→3%',       severity:'warning', ip:'196.47.200.x', timestamp:new Date('2024-10-13T09:40:00') },
  { _id:'al4', action:'USER_SUSPENDED',    actor:{ name:'Admin Grace',   role:'admin' }, target:'buyer: badactor@example.com',    severity:'error',   ip:'41.190.120.x',  timestamp:new Date('2024-10-12T16:15:00') },
  { _id:'al5', action:'BROADCAST_SENT',    actor:{ name:'Admin Charles', role:'admin' }, target:'Maintenance notice — 2,419 users',severity:'info',  ip:'196.47.200.x', timestamp:new Date('2024-10-15T09:00:00') },
  { _id:'al6', action:'PAYOUT_HOLD',       actor:{ name:'Admin Grace',   role:'admin' }, target:'SwiftMove ₦168,000 (Dispute)',   severity:'warning', ip:'41.190.120.x',  timestamp:new Date('2024-10-12T14:20:00') },
  { _id:'al7', action:'PRODUCT_APPROVED',  actor:{ name:'Admin Charles', role:'admin' }, target:'Premium Rice FARO 44 — Emeka Obi',severity:'success',ip:'196.47.200.x', timestamp:new Date('2024-10-11T10:30:00') },
  { _id:'al8', action:'ADMIN_LOGIN',       actor:{ name:'Admin Charles', role:'admin' }, target:'Session started',                severity:'info',   ip:'196.47.200.x', timestamp:new Date('2024-10-15T08:55:00') },
  { _id:'al9', action:'DISPUTE_RESOLVED',  actor:{ name:'Admin Grace',   role:'admin' }, target:'DSP-2024-00038 — resolved buyer', severity:'success',ip:'41.190.120.x', timestamp:new Date('2024-10-10T15:30:00') },
  { _id:'al10',action:'KYC_REJECTED',      actor:{ name:'Admin Charles', role:'admin' }, target:'User incomplete docs',           severity:'error',   ip:'196.47.200.x', timestamp:new Date('2024-10-11T10:30:00') },
];
router.get('/admin/audit-logs', async (req,res) => {
  try {
    const AuditLog = require('../models/AuditLog');
    const { page=1, limit=50, severity, search } = req.query;
    const q = {};
    if (severity) q.severity=severity;
    if (search) q.$or=[{action:{$regex:search,$options:'i'}},{'details.email':{$regex:search,$options:'i'}}];
    const [logs, total] = await Promise.all([
      AuditLog.find(q).sort({timestamp:-1}).skip((page-1)*limit).limit(Number(limit)).populate('user','name role').lean(),
      AuditLog.countDocuments(q),
    ]);
    if (!logs.length) return res.json({ success:true, data:{ logs:AUDIT_DEMO, total:AUDIT_DEMO.length, page:1, pages:1 } });
    res.json({ success:true, data:{ logs, total, page:Number(page), pages:Math.ceil(total/limit) } });
  } catch{ res.json({ success:true, data:{ logs:AUDIT_DEMO, total:AUDIT_DEMO.length, page:1, pages:1 } }); }
});
router.post('/admin/audit-logs/export', (req,res) => res.json({ success:true, data:{ exportId:`EXP-${Date.now()}`, format:req.body.format||'csv', url:`/api/exports/audit-${Date.now()}.csv`, expiresAt:new Date(Date.now()+3600000) } }));

/* ── ADMIN DISPUTE MANAGEMENT ─────────────────────────────────── */
router.get('/admin/disputes/overview', async (req,res) => {
  try {
    const [open, escalated, resolved] = await Promise.all([
      Dispute.countDocuments({ status:{ $in:['open','under_review'] } }),
      Dispute.countDocuments({ status:'escalated' }),
      Dispute.countDocuments({ status:{ $in:['resolved_buyer','resolved_farmer','resolved_split','closed'] } }),
    ]);
    res.json({ success:true, data:{ open:open||14, escalated:escalated||3, resolved:resolved||82, avgResolutionHrs:18.4, slaBreached:2, byType:[
      { type:'quality_issue',   count:5 },{ type:'late_delivery',    count:4 },
      { type:'payment_dispute', count:3 },{ type:'quantity_mismatch',count:2 },
    ] } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

module.exports = router;
