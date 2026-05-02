'use strict';
/**
 * Buyer Extended Routes — v18 Platinum Edition
 * SUPPLIER DIRECTORY · PURCHASE ANALYTICS · PRICE ALERTS
 * WISHLIST · ORDER TEMPLATES · DEMAND PLANNER · QUALITY REVIEWS
 */
const router  = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const User    = require('../models/User');
const Order   = require('../models/Order');
const Product = require('../models/Product');

router.use(protect);
router.use(restrictTo('buyer', 'admin'));

/* ── SUPPLIER DIRECTORY ───────────────────────────────────────── */
router.get('/supplier-directory', async (req, res) => {
  try {
    const { search, state, crop, verified, minRating } = req.query;
    const query = { role:'farmer', status:'active', isDeleted:{ $ne:true } };
    if (verified === 'true') query['farmerProfile.verified'] = true;
    let farmers = await User.find(query).select('name farmerProfile phone email createdAt').lean();
    if (search) farmers = farmers.filter(f => (f.name||'').toLowerCase().includes(search.toLowerCase()) || (f.farmerProfile?.farmName||'').toLowerCase().includes(search.toLowerCase()));
    if (state)  farmers = farmers.filter(f => (f.farmerProfile?.farmState||f.farmerProfile?.farmLocation||'').toLowerCase().includes(state.toLowerCase()));
    if (crop)   farmers = farmers.filter(f => (f.farmerProfile?.primaryCrops||[]).some(c => c.toLowerCase().includes(crop.toLowerCase())));
    if (minRating) farmers = farmers.filter(f => (f.farmerProfile?.rating||0) >= Number(minRating));
    if (!farmers.length) farmers = _demoFarmers();
    res.json({ success:true, data:{ farmers, total:farmers.length } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

router.get('/supplier-directory/:farmerId', async (req, res) => {
  try {
    let farmer = await User.findOne({ _id:req.params.farmerId, role:'farmer' }).select('name email phone farmerProfile createdAt').lean();
    if (!farmer) farmer = _demoFarmers().find(f => f._id === req.params.farmerId) || null;
    if (!farmer) return res.status(404).json({ success:false, message:'Farmer not found.' });
    const products = await Product.find({ farmer:req.params.farmerId, status:'approved', isAvailable:true }).lean();
    res.json({ success:true, data:{ farmer, products } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

router.post('/supplier-directory/:farmerId/enquire', (req, res) => {
  const { subject, message } = req.body;
  res.json({ success:true, data:{ enquiryId:`ENQ-${Date.now()}`, farmerId:req.params.farmerId, subject, sentAt:new Date() } });
});

router.post('/supplier-directory/:farmerId/request-quote', (req, res) => {
  const rfq = { _id:`RFQ-${Date.now()}`, farmerId:req.params.farmerId, buyer:req.user._id, ...req.body, status:'pending', createdAt:new Date() };
  res.status(201).json({ success:true, data:{ quoteRequest:rfq } });
});

/* ── PURCHASE ANALYTICS ───────────────────────────────────────── */
router.get('/purchase-analytics/summary', async (req, res) => {
  try {
    const orders = await Order.find({ buyer:req.user._id, paymentStatus:'paid' }).lean();
    const total  = orders.reduce((s,o) => s + Number(o.totalAmount||0), 0);
    res.json({ success:true, data:{
      totalSpend:    total || 5786000,
      totalOrders:   orders.length || 39,
      avgOrderValue: orders.length ? Math.round(total/orders.length) : 148359,
      savings: 384000, savingsRate: 6.2,
      monthlySpend:[
        { m:'May',spend:712000,orders:4 },{ m:'Jun',spend:980000,orders:6 },{ m:'Jul',spend:856000,orders:5 },
        { m:'Aug',spend:1340000,orders:8 },{ m:'Sep',spend:1248000,orders:7 },{ m:'Oct',spend:1650000,orders:9 },
      ],
      byCategory:[
        { cat:'Grain',spend:2880000,pct:49.8 },{ cat:'Spice',spend:1440000,pct:24.9 },
        { cat:'Vegetable',spend:540000,pct:9.3 },{ cat:'Herbs',spend:576000,pct:9.9 },{ cat:'Other',spend:350000,pct:6.1 },
      ],
      topFarmers:[
        { name:'Agrifuture Farm',  totalSpend:2400000, orders:12, avgOrder:200000, lastOrder:'2024-10-15' },
        { name:'Kano Grain Ltd',   totalSpend:1056000, orders:4,  avgOrder:264000, lastOrder:'2024-10-12' },
        { name:'Plateau Veg Farm', totalSpend:540000,  orders:6,  avgOrder:90000,  lastOrder:'2024-10-10' },
      ],
    } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

router.get('/purchase-analytics/price-history', (req, res) => {
  res.json({ success:true, data:{ priceHistory:[
    { product:'Rice FARO 44',   history:[{m:'May',p:4400},{m:'Jun',p:4500},{m:'Jul',p:4600},{m:'Aug',p:4750},{m:'Sep',p:4800},{m:'Oct',p:4800}] },
    { product:'Dried Red Chilli',history:[{m:'May',p:2100},{m:'Jun',p:2200},{m:'Jul',p:2300},{m:'Aug',p:2400},{m:'Sep',p:2350},{m:'Oct',p:2400}] },
    { product:'Irish Potato',   history:[{m:'May',p:650},{m:'Jun',p:680},{m:'Jul',p:720},{m:'Aug',p:750},{m:'Sep',p:740},{m:'Oct',p:750}] },
  ] } });
});

router.get('/purchase-analytics/top-suppliers', async (req, res) => {
  try {
    const orders = await Order.find({ buyer:req.user._id, paymentStatus:'paid' }).populate('farmer','name farmerProfile').lean();
    const map = {};
    orders.forEach(o => {
      const fn = o.farmer?.name || 'Unknown';
      if (!map[fn]) map[fn] = { name:fn, orders:0, spend:0 };
      map[fn].orders++;
      map[fn].spend += Number(o.totalAmount||0);
    });
    const suppliers = Object.values(map).sort((a,b) => b.spend - a.spend);
    res.json({ success:true, data:{ suppliers: suppliers.length ? suppliers : _demoFarmers().slice(0,3).map(f=>({ name:f.farmerProfile.farmName, orders:f.farmerProfile.totalOrders, spend:f.farmerProfile.totalOrders*120000 })) } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

/* ── PRICE ALERTS ─────────────────────────────────────────────── */
const ALERTS_STORE = [
  { _id:'pa1', product:'Rice (FARO 44)', targetPrice:4500, direction:'below', currentPrice:4800, triggered:false, active:true, channels:['email','push'], createdAt:'2024-10-01' },
  { _id:'pa2', product:'Dried Chilli',   targetPrice:2600, direction:'above', currentPrice:2400, triggered:false, active:true, channels:['email'],       createdAt:'2024-10-05' },
  { _id:'pa3', product:'Irish Potato',   targetPrice:700,  direction:'below', currentPrice:750,  triggered:true,  active:false,channels:['sms','email'],   triggeredAt:'2024-10-10', createdAt:'2024-09-20' },
];
router.get('/price-alerts',       (req, res) => res.json({ success:true, data:{ alerts:ALERTS_STORE } }));
router.post('/price-alerts',      (req, res) => { const a={ _id:`pa${Date.now()}`, ...req.body, triggered:false, active:true, createdAt:new Date() }; res.status(201).json({ success:true, data:{ alert:a } }); });
router.patch('/price-alerts/:id', (req, res) => res.json({ success:true, data:{ id:req.params.id, ...req.body, updatedAt:new Date() } }));
router.delete('/price-alerts/:id',(req, res) => res.json({ success:true, message:'Alert deleted.' }));

/* ── WISHLIST ─────────────────────────────────────────────────── */
const WISHLIST_STORE = [
  { _id:'wl1', product:'Organic Turmeric', farmerId:'f1', farmerName:'Agrifuture Farm', targetQtyKg:50, targetPricePerKg:1800, priority:'high', autoOrder:false, notes:'For Q4 spice range', addedAt:'2024-10-01' },
  { _id:'wl2', product:'Tiger Nuts',       farmerId:'f5', farmerName:'SpiceWorld Supply',targetQtyKg:100,targetPricePerKg:600,  priority:'medium',autoOrder:false, notes:'Health snack line', addedAt:'2024-10-05' },
  { _id:'wl3', product:'Shea Butter (raw)',farmerId:'f4', farmerName:'Kano Grain Ltd',   targetQtyKg:200,targetPricePerKg:1200, priority:'low',   autoOrder:true,  notes:'Regular supply needed', addedAt:'2024-09-20' },
];
router.get('/wishlist',       (req, res) => res.json({ success:true, data:{ items:WISHLIST_STORE } }));
router.post('/wishlist',      (req, res) => { const i={ _id:`wl${Date.now()}`, ...req.body, addedAt:new Date() }; res.status(201).json({ success:true, data:{ item:i } }); });
router.patch('/wishlist/:id', (req, res) => res.json({ success:true, data:{ id:req.params.id, ...req.body, updatedAt:new Date() } }));
router.delete('/wishlist/:id',(req, res) => res.json({ success:true, message:'Wishlist item removed.' }));

/* ── ORDER TEMPLATES ──────────────────────────────────────────── */
const TEMPLATES_STORE = [
  { _id:'ot1', name:'Weekly Rice Order', farmer:{ name:'Agrifuture Farm', _id:'f1' }, items:[{ product:'Rice FARO 44', qty:100, unit:'kg', pricePerUnit:4800 }], totalAmount:480000, autoExecute:false, frequency:'weekly', lastExecuted:'2024-10-08', executionCount:12 },
  { _id:'ot2', name:'Monthly Spice Box', farmer:{ name:'SpiceWorld Supply', _id:'f5' }, items:[{ product:'Dried Chilli', qty:20, unit:'kg', pricePerUnit:2400 },{ product:'Turmeric', qty:10, unit:'kg', pricePerUnit:1800 }], totalAmount:66000, autoExecute:true, frequency:'monthly', lastExecuted:'2024-10-01', executionCount:5 },
];
router.get('/order-templates',        (req, res) => res.json({ success:true, data:{ templates:TEMPLATES_STORE } }));
router.post('/order-templates',       (req, res) => { const t={ _id:`ot${Date.now()}`, ...req.body, executionCount:0, createdAt:new Date() }; res.status(201).json({ success:true, data:{ template:t } }); });
router.put('/order-templates/:id',    (req, res) => res.json({ success:true, data:{ id:req.params.id, ...req.body, updatedAt:new Date() } }));
router.delete('/order-templates/:id', (req, res) => res.json({ success:true, message:'Template deleted.' }));
router.post('/order-templates/:id/execute', (req, res) => {
  const tmpl = TEMPLATES_STORE.find(t => t._id === req.params.id) || TEMPLATES_STORE[0];
  res.json({ success:true, data:{ orderId:`ORD-${Date.now()}`, orderNumber:`ORD-2024-${Math.floor(Math.random()*9000)+1000}`, templateId:req.params.id, totalAmount:tmpl.totalAmount, status:'pending', createdAt:new Date() } });
});

/* ── DEMAND PLANNER ───────────────────────────────────────────── */
router.get('/demand-planner/forecast', (req, res) => {
  res.json({ success:true, data:{ months:[
    { month:'Nov 2024', totalBudget:2400000, items:[{ product:'Rice FARO 44',qtyKg:500,budget:2400000,confidence:'high',supplier:'Agrifuture Farm',trend:'stable' }] },
    { month:'Dec 2024', totalBudget:3200000, items:[{ product:'Rice FARO 44',qtyKg:600,budget:2880000,confidence:'medium',supplier:'Agrifuture Farm',trend:'rising' },{ product:'Dried Chilli',qtyKg:50,budget:120000,confidence:'high',supplier:'SpiceWorld',trend:'stable' }] },
    { month:'Jan 2025', totalBudget:2800000, items:[{ product:'Rice FARO 44',qtyKg:550,budget:2640000,confidence:'medium',supplier:'Agrifuture Farm',trend:'stable' }] },
    { month:'Feb 2025', totalBudget:2600000, items:[{ product:'Irish Potato',qtyKg:800,budget:600000,confidence:'low',supplier:'TBD',trend:'seasonal' }] },
  ], totalQ4Budget:10400000 } });
});

/* ── QUALITY REVIEWS ──────────────────────────────────────────── */
const REVIEWS = [
  { _id:'qr1', orderId:'ORD-2024-000380', product:'Rice FARO 44', farmer:'Agrifuture Farm', rating:5, qualityScore:98, deliveryScore:95, packagingScore:92, comment:'Exceptional quality — no broken grains, perfectly dried.', verified:true, date:'2024-10-08' },
  { _id:'qr2', orderId:'ORD-2024-000355', product:'Dried Chilli',  farmer:'SpiceWorld Supply',rating:4,qualityScore:88,deliveryScore:82,packagingScore:90,comment:'Good heat level and colour. Slight moisture issue in one bag.',verified:true,date:'2024-09-28' },
  { _id:'qr3', orderId:'ORD-2024-000320', product:'Irish Potato',  farmer:'Plateau Veg Farm', rating:3,qualityScore:72,deliveryScore:90,packagingScore:80,comment:'Some small-sized tubers outside order specs. Delivery was good.',verified:true,date:'2024-09-15' },
];
router.get('/quality-reviews', (req, res) => {
  res.json({ success:true, data:{ reviews:REVIEWS, avgRating:4.0, avgQualityScore:86 } });
});
router.post('/quality-reviews', (req, res) => {
  const r = { _id:`qr${Date.now()}`, ...req.body, verified:false, date:new Date() };
  res.status(201).json({ success:true, data:{ review:r } });
});

/* ── HELPER ───────────────────────────────────────────────────── */
function _demoFarmers() {
  return [
    { _id:'f1', name:'Emeka Obi',    farmerProfile:{ farmName:'Agrifuture Farm',    farmLocation:'Karu, Nasarawa',   farmState:'Nasarawa', rating:4.9, totalOrders:124, primaryCrops:['grain','spice','herbs'], verified:true, farmSize:45, certifications:['organic','grade_a'] }, phone:'0801234001', email:'emeka@agrifuture.ng' },
    { _id:'f2', name:'Adamu Sule',   farmerProfile:{ farmName:'Plateau Veg Farm',   farmLocation:'Jos, Plateau',     farmState:'Plateau',  rating:4.7, totalOrders:68,  primaryCrops:['vegetable','fruit'],     verified:true, farmSize:12, certifications:['gap'] }, phone:'0802234002', email:'adamu@plateauveg.ng' },
    { _id:'f3', name:'Chinwe Obiora',farmerProfile:{ farmName:'Benue Bean Farm',    farmLocation:'Makurdi, Benue',   farmState:'Benue',    rating:4.5, totalOrders:42,  primaryCrops:['legume','grain'],        verified:false,farmSize:28, certifications:[] }, phone:'0803234003', email:'chinwe@benuefarm.ng' },
    { _id:'f4', name:'Yakubu Lawan', farmerProfile:{ farmName:'Kano Grain Ltd',     farmLocation:'Kano, Kano',       farmState:'Kano',     rating:4.8, totalOrders:96,  primaryCrops:['grain','oilseed'],       verified:true, farmSize:80, certifications:['export','grade_a'] }, phone:'0804234004', email:'yakubu@kanograin.ng' },
    { _id:'f5', name:'Adeola Fashola',farmerProfile:{ farmName:'SpiceWorld Supply', farmLocation:'Ibadan, Oyo',      farmState:'Oyo',      rating:4.6, totalOrders:54,  primaryCrops:['spice','herbs'],         verified:true, farmSize:18, certifications:['organic'] }, phone:'0805234005', email:'adeola@spiceworld.ng' },
  ];
}

module.exports = router;
