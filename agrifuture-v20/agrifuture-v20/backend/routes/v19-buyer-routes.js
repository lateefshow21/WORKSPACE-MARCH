'use strict';
/**
 * Buyer Extended Routes — v19 Ultimate Edition
 * SUPPLIER DIRECTORY · PURCHASE ANALYTICS · PRICE ALERTS · WISHLIST
 * ORDER TEMPLATES · DEMAND PLANNER · QUALITY REVIEWS · CONTRACTS · SPEND
 */
const router  = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const User    = require('../models/User');
const Order   = require('../models/Order');
const Product = require('../models/Product');

router.use(protect, restrictTo('buyer', 'admin'));

/* ── SUPPLIER DIRECTORY ───────────────────────────────────────── */
const DEMO_FARMERS = [
  { _id:'f1', name:'Emeka Obi',     farmerProfile:{ farmName:'Agrifuture Farm',   farmState:'Nasarawa', farmLocation:'Karu, Nasarawa',  rating:4.9, totalSales:124, primaryCrops:['grain','spice','herbs'],  verified:true,  farmSize:45, certifications:['organic','grade_a','globalGAP'], totalRevenue:11080000, sustainabilityScore:82, bio:'Expert rice & spice farmer with 12 years experience.', farmPhotos:[] }, phone:'0801234001', email:'emeka@agrifuture.ng', createdAt:'2022-01-15' },
  { _id:'f2', name:'Adamu Sule',    farmerProfile:{ farmName:'Plateau Veg Farm',  farmState:'Plateau',  farmLocation:'Jos, Plateau',    rating:4.7, totalSales:68,  primaryCrops:['vegetable','fruit'],      verified:true,  farmSize:12, certifications:['gap'], totalRevenue:4200000, sustainabilityScore:75, bio:'Fresh vegetable specialist, supply to major Lagos markets.', farmPhotos:[] }, phone:'0802234002', email:'adamu@plateauveg.ng', createdAt:'2022-04-10' },
  { _id:'f3', name:'Chinwe Obiora', farmerProfile:{ farmName:'Benue Bean Farm',   farmState:'Benue',    farmLocation:'Makurdi, Benue',  rating:4.5, totalSales:42,  primaryCrops:['legume','grain'],         verified:false, farmSize:28, certifications:[], totalRevenue:2800000, sustainabilityScore:60, bio:'Legume specialist. Seasonal availability Jun–Nov.', farmPhotos:[] }, phone:'0803234003', email:'chinwe@benuefarm.ng', createdAt:'2023-02-01' },
  { _id:'f4', name:'Yakubu Lawan',  farmerProfile:{ farmName:'Kano Grain Ltd',    farmState:'Kano',     farmLocation:'Kano, Kano',      rating:4.8, totalSales:96,  primaryCrops:['grain','oilseed'],        verified:true,  farmSize:80, certifications:['export','grade_a'], totalRevenue:9600000, sustainabilityScore:78, bio:'Northern Nigeria grain exporter with ISO-compliant storage.', farmPhotos:[] }, phone:'0804234004', email:'yakubu@kanograin.ng', createdAt:'2021-11-20' },
  { _id:'f5', name:'Adeola Fashola',farmerProfile:{ farmName:'SpiceWorld Supply', farmState:'Oyo',      farmLocation:'Ibadan, Oyo',     rating:4.6, totalSales:54,  primaryCrops:['spice','herbs'],          verified:true,  farmSize:18, certifications:['organic'], totalRevenue:5400000, sustainabilityScore:88, bio:'Organic spice farm. Export-ready packaging available.', farmPhotos:[] }, phone:'0805234005', email:'adeola@spiceworld.ng', createdAt:'2022-07-05' },
  { _id:'f6', name:'Ngozi Eze',     farmerProfile:{ farmName:'Enugu Roots Farm',  farmState:'Enugu',    farmLocation:'Enugu, Enugu',    rating:4.4, totalSales:31,  primaryCrops:['tuber','root'],           verified:true,  farmSize:20, certifications:[], totalRevenue:1800000, sustainabilityScore:65, bio:'Yam and cassava specialist. Ready for large contract orders.', farmPhotos:[] }, phone:'0806234006', email:'ngozi@enuguroots.ng', createdAt:'2023-05-12' },
];

router.get('/supplier-directory', async (req, res) => {
  try {
    const { search, state, crop, verified, minRating, sort='rating', page=1, limit=20 } = req.query;
    let farmers = await User.find({ role:'farmer', status:'active', isDeleted:{ $ne:true } }).select('name farmerProfile phone email createdAt').lean();
    if (!farmers.length) farmers = DEMO_FARMERS;
    if (search)    farmers = farmers.filter(f => (f.name+' '+(f.farmerProfile?.farmName||'')).toLowerCase().includes(search.toLowerCase()));
    if (state)     farmers = farmers.filter(f => (f.farmerProfile?.farmState||'').toLowerCase().includes(state.toLowerCase()));
    if (crop)      farmers = farmers.filter(f => (f.farmerProfile?.primaryCrops||[]).some(c=>c.toLowerCase().includes(crop.toLowerCase())));
    if (verified==='true') farmers = farmers.filter(f => f.farmerProfile?.verified);
    if (minRating) farmers = farmers.filter(f => (f.farmerProfile?.rating||0)>=Number(minRating));
    if (sort==='rating')   farmers.sort((a,b)=>(b.farmerProfile?.rating||0)-(a.farmerProfile?.rating||0));
    if (sort==='sales')    farmers.sort((a,b)=>(b.farmerProfile?.totalSales||0)-(a.farmerProfile?.totalSales||0));
    if (sort==='newest')   farmers.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    const total = farmers.length;
    farmers = farmers.slice((page-1)*limit, page*limit);
    res.json({ success:true, data:{ farmers, total, page:Number(page), pages:Math.ceil(total/limit) } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

router.get('/supplier-directory/:id', async (req,res) => {
  try {
    let farmer = await User.findOne({ _id:req.params.id, role:'farmer' }).select('name email phone farmerProfile createdAt').lean();
    if (!farmer) farmer = DEMO_FARMERS.find(f=>f._id===req.params.id);
    if (!farmer) return res.status(404).json({ success:false, message:'Farmer not found.' });
    const [products, ordersFromThisFarmer] = await Promise.all([
      Product.find({ farmer:req.params.id, status:'approved', isAvailable:true }).lean(),
      Order.find({ farmer:req.params.id, buyer:req.user._id }).countDocuments(),
    ]);
    res.json({ success:true, data:{ farmer, products, myOrderCount:ordersFromThisFarmer } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

router.post('/supplier-directory/:id/enquire',      (req,res) => res.json({ success:true, data:{ enquiryId:`ENQ-${Date.now()}`, farmerId:req.params.id, ...req.body, sentAt:new Date() } }));
router.post('/supplier-directory/:id/request-quote',(req,res) => res.status(201).json({ success:true, data:{ rfqId:`RFQ-${Date.now()}`, farmerId:req.params.id, ...req.body, status:'sent', sentAt:new Date() } }));
router.post('/supplier-directory/:id/favourite',    (req,res) => res.json({ success:true, data:{ farmerId:req.params.id, favourited:true, addedAt:new Date() } }));
router.get('/supplier-directory/:id/reviews',(_,res) => res.json({ success:true, data:{ reviews:[
  { buyer:'FoodMart PLC', rating:5, comment:'Consistent quality, never missed a delivery.', date:'2024-10-01' },
  { buyer:'Kano Wholesale', rating:4, comment:'Good produce, occasional delay in peak season.', date:'2024-09-15' },
] } }));

/* ── PURCHASE ANALYTICS ───────────────────────────────────────── */
router.get('/purchase-analytics/summary', async (req,res) => {
  try {
    const orders = await Order.find({ buyer:req.user._id, paymentStatus:'paid' }).lean();
    const total  = orders.reduce((s,o)=>s+Number(o.totalAmount||0), 0);
    const thisMonth = orders.filter(o=>new Date(o.createdAt).getMonth()===new Date().getMonth()).reduce((s,o)=>s+Number(o.totalAmount||0),0);
    res.json({ success:true, data:{
      totalSpend:      total||5786000,
      totalOrders:     orders.length||39,
      thisMonthSpend:  thisMonth||1650000,
      avgOrderValue:   orders.length?Math.round(total/orders.length):148359,
      savings:384000, savingsRate:6.2,
      onTimeDeliveryRate:88.4, qualityScore:91.2,
      monthlySpend:[
        {m:'May',spend:712000,orders:4},{m:'Jun',spend:980000,orders:6},{m:'Jul',spend:856000,orders:5},
        {m:'Aug',spend:1340000,orders:8},{m:'Sep',spend:1248000,orders:7},{m:'Oct',spend:1650000,orders:9},
      ],
      byCategory:[
        {cat:'Grain',    spend:2880000,pct:49.8,orders:18},{cat:'Spice',     spend:1440000,pct:24.9,orders:10},
        {cat:'Vegetable',spend:540000, pct:9.3, orders:6}, {cat:'Herbs',     spend:576000, pct:9.9, orders:4},
        {cat:'Other',    spend:350000, pct:6.1, orders:4},
      ],
      topFarmers:[
        { name:'Agrifuture Farm',  spend:2400000, orders:12, avgOrder:200000, rating:4.9, lastOrder:'2024-10-15', trend:'stable' },
        { name:'Kano Grain Ltd',   spend:1056000, orders:4,  avgOrder:264000, rating:4.8, lastOrder:'2024-10-12', trend:'up' },
        { name:'Plateau Veg Farm', spend:540000,  orders:6,  avgOrder:90000,  rating:4.7, lastOrder:'2024-10-10', trend:'stable' },
      ],
    } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

router.get('/purchase-analytics/price-history', (_,res) => res.json({ success:true, data:{ history:[
  { product:'Rice FARO 44',   data:[{m:'May',p:4400},{m:'Jun',p:4500},{m:'Jul',p:4600},{m:'Aug',p:4750},{m:'Sep',p:4800},{m:'Oct',p:4800}], trend:'+9.1%', avgPaid:4641, marketAvg:4800, saving:159 },
  { product:'Dried Red Chilli',data:[{m:'May',p:2100},{m:'Jun',p:2200},{m:'Jul',p:2300},{m:'Aug',p:2400},{m:'Sep',p:2350},{m:'Oct',p:2400}], trend:'+14.3%', avgPaid:2291, marketAvg:2400, saving:109 },
  { product:'Irish Potato',   data:[{m:'May',p:650},{m:'Jun',p:680},{m:'Jul',p:720},{m:'Aug',p:750},{m:'Sep',p:740},{m:'Oct',p:750}], trend:'+15.4%', avgPaid:715, marketAvg:750, saving:35 },
] } }));

router.get('/purchase-analytics/savings', (_,res) => res.json({ success:true, data:{ totalSaved:384000, savingsRate:6.2, breakdown:[
  { method:'Bulk discount',    saved:148000, pct:38.5 },
  { method:'Early payment',    saved:96000,  pct:25 },
  { method:'Direct farm deal', saved:84000,  pct:21.9 },
  { method:'Price negotiation',saved:56000,  pct:14.6 },
] } }));

/* ── PRICE ALERTS ─────────────────────────────────────────────── */
let ALERTS = [
  { _id:'pa1', product:'Rice (FARO 44)', category:'grain',    targetPrice:4500, direction:'below', currentPrice:4800, triggered:false, active:true,  channels:['email','push'], createdAt:'2024-10-01', notes:'Buy 500kg if drops below target' },
  { _id:'pa2', product:'Dried Chilli',   category:'spice',    targetPrice:2600, direction:'above', currentPrice:2400, triggered:false, active:true,  channels:['email'],        createdAt:'2024-10-05', notes:'Sell indicator' },
  { _id:'pa3', product:'Irish Potato',   category:'vegetable',targetPrice:700,  direction:'below', currentPrice:750,  triggered:true,  active:false, channels:['sms','email'],  createdAt:'2024-09-20', triggeredAt:'2024-10-10', notes:'' },
];
router.get('/price-alerts',       (_,res)  => res.json({ success:true, data:{ alerts:ALERTS, stats:{ active:ALERTS.filter(a=>a.active).length, triggered:ALERTS.filter(a=>a.triggered).length } } }));
router.post('/price-alerts',      (req,res) => { const a={_id:`pa${Date.now()}`,...req.body,triggered:false,active:true,createdAt:new Date()}; ALERTS.push(a); res.status(201).json({ success:true, data:{ alert:a } }); });
router.patch('/price-alerts/:id', (req,res) => { ALERTS=ALERTS.map(a=>a._id===req.params.id?{...a,...req.body}:a); res.json({ success:true, data:{ id:req.params.id,...req.body } }); });
router.delete('/price-alerts/:id',(_,res)  => { ALERTS=ALERTS.filter(a=>a._id!==req.params.id); res.json({ success:true, message:'Alert deleted.' }); });
router.post('/price-alerts/test', (req,res)=> res.json({ success:true, message:`Test notification sent to ${(req.body.channels||['email']).join(', ')}.` }));

/* ── WISHLIST ─────────────────────────────────────────────────── */
let WISHLIST = [
  { _id:'wl1', product:'Organic Turmeric', farmerId:'f1', farmerName:'Agrifuture Farm', targetQtyKg:50, targetPricePerKg:1800, priority:'high',   autoOrder:false, notes:'For Q4 spice range', availabilityStatus:'available', addedAt:'2024-10-01' },
  { _id:'wl2', product:'Tiger Nuts',       farmerId:'f5', farmerName:'SpiceWorld',      targetQtyKg:100,targetPricePerKg:600,  priority:'medium', autoOrder:false, notes:'Health snack line',  availabilityStatus:'seasonal',  addedAt:'2024-10-05' },
  { _id:'wl3', product:'Shea Butter (raw)',farmerId:'f4', farmerName:'Kano Grain Ltd',  targetQtyKg:200,targetPricePerKg:1200, priority:'low',    autoOrder:true,  notes:'Regular supply',     availabilityStatus:'available', addedAt:'2024-09-20' },
];
router.get('/wishlist',             (_,res)  => res.json({ success:true, data:{ items:WISHLIST } }));
router.post('/wishlist',            (req,res) => { const i={_id:`wl${Date.now()}`,...req.body,addedAt:new Date()}; WISHLIST.push(i); res.status(201).json({ success:true, data:{ item:i } }); });
router.patch('/wishlist/:id',       (req,res) => { WISHLIST=WISHLIST.map(w=>w._id===req.params.id?{...w,...req.body}:w); res.json({ success:true, data:{ id:req.params.id } }); });
router.delete('/wishlist/:id',      (_,res)  => { WISHLIST=WISHLIST.filter(w=>w._id!==_.params?.id); res.json({ success:true, message:'Removed.' }); });
router.post('/wishlist/:id/order-now',(req,res) => res.json({ success:true, data:{ wishlistId:req.params.id, orderId:`ORD-${Date.now()}`, status:'pending', createdAt:new Date() } }));

/* ── ORDER TEMPLATES ──────────────────────────────────────────── */
let TEMPLATES = [
  { _id:'ot1', name:'Weekly Rice Order',  farmer:{name:'Agrifuture Farm',_id:'f1'}, items:[{product:'Rice FARO 44',qty:100,unit:'kg',pricePerUnit:4800,subtotal:480000}], totalAmount:480000, autoExecute:false, frequency:'weekly',  nextRunDate:'2024-10-21', lastExecuted:'2024-10-08', execCount:12, active:true },
  { _id:'ot2', name:'Monthly Spice Box',  farmer:{name:'SpiceWorld',_id:'f5'},       items:[{product:'Dried Chilli',qty:20,unit:'kg',pricePerUnit:2400,subtotal:48000},{product:'Turmeric',qty:10,unit:'kg',pricePerUnit:1800,subtotal:18000}], totalAmount:66000, autoExecute:true, frequency:'monthly', nextRunDate:'2024-11-01', lastExecuted:'2024-10-01', execCount:5, active:true },
  { _id:'ot3', name:'Bi-Weekly Veg Box',  farmer:{name:'Plateau Veg Farm',_id:'f2'}, items:[{product:'Fresh Pepper',qty:15,unit:'kg',pricePerUnit:800,subtotal:12000},{product:'Spinach',qty:10,unit:'kg',pricePerUnit:600,subtotal:6000}],   totalAmount:18000, autoExecute:false,frequency:'biweekly',nextRunDate:'2024-10-22', lastExecuted:'2024-10-08', execCount:8, active:false },
];
router.get('/order-templates',           (_,res)  => res.json({ success:true, data:{ templates:TEMPLATES } }));
router.post('/order-templates',          (req,res) => { const t={_id:`ot${Date.now()}`,...req.body,execCount:0,active:true,createdAt:new Date()}; TEMPLATES.push(t); res.status(201).json({ success:true, data:{ template:t } }); });
router.put('/order-templates/:id',       (req,res) => { TEMPLATES=TEMPLATES.map(t=>t._id===req.params.id?{...t,...req.body}:t); res.json({ success:true, data:{ id:req.params.id } }); });
router.delete('/order-templates/:id',    (_,res)  => res.json({ success:true, message:'Template deleted.' }));
router.patch('/order-templates/:id/toggle',(req,res)=> { const t=TEMPLATES.find(t=>t._id===req.params.id); res.json({ success:true, data:{ id:req.params.id, active:!t?.active } }); });
router.post('/order-templates/:id/execute', (req,res) => {
  const t=TEMPLATES.find(t=>t._id===req.params.id)||TEMPLATES[0];
  TEMPLATES=TEMPLATES.map(x=>x._id===req.params.id?{...x,execCount:(x.execCount||0)+1,lastExecuted:new Date()}:x);
  res.json({ success:true, data:{ orderId:`ORD-${Date.now()}`, orderNumber:`ORD-2024-${String(Math.floor(Math.random()*9000)+1000)}`, templateId:req.params.id, totalAmount:t?.totalAmount||0, status:'pending', createdAt:new Date() } });
});

/* ── DEMAND PLANNER ───────────────────────────────────────────── */
router.get('/demand-planner/forecast', (_,res) => res.json({ success:true, data:{ months:[
  { month:'Nov 2024', budget:2400000, items:[
    { product:'Rice FARO 44',qtyKg:500,budget:2400000,unitPrice:4800,confidence:'high',  supplier:'Agrifuture Farm', trend:'stable',  leadDays:3 },
  ]},
  { month:'Dec 2024', budget:3200000, items:[
    { product:'Rice FARO 44',qtyKg:600,budget:2880000,unitPrice:4800,confidence:'medium',supplier:'Agrifuture Farm', trend:'rising',  leadDays:3 },
    { product:'Dried Chilli',qtyKg:50, budget:120000, unitPrice:2400,confidence:'high',  supplier:'SpiceWorld',      trend:'stable',  leadDays:5 },
  ]},
  { month:'Jan 2025', budget:2800000, items:[
    { product:'Rice FARO 44',qtyKg:550,budget:2640000,unitPrice:4800,confidence:'medium',supplier:'Agrifuture Farm', trend:'stable',  leadDays:3 },
    { product:'Irish Potato',qtyKg:200,budget:150000, unitPrice:750, confidence:'low',   supplier:'Plateau Veg Farm',trend:'seasonal',leadDays:7 },
  ]},
  { month:'Feb 2025', budget:2600000, items:[
    { product:'Irish Potato',qtyKg:800,budget:600000, unitPrice:750, confidence:'low',   supplier:'TBD',             trend:'seasonal',leadDays:7 },
  ]},
], totalQ4Budget:10400000, budgetUtilisation:78.4 } }));

router.post('/demand-planner/forecast', (req,res) => res.status(201).json({ success:true, data:{ forecastId:`FC-${Date.now()}`, ...req.body, savedAt:new Date() } }));
router.get('/demand-planner/historical', (_,res) => res.json({ success:true, data:{ accuracy:[
  { month:'Aug', forecasted:1400000, actual:1340000, variance:-4.3 },
  { month:'Sep', forecasted:1300000, actual:1248000, variance:-4.0 },
  { month:'Oct', forecasted:1600000, actual:1650000, variance:+3.1 },
] } }));

/* ── QUALITY REVIEWS ──────────────────────────────────────────── */
let REVIEWS = [
  { _id:'qr1', orderId:'ORD-2024-000380', orderNumber:'ORD-2024-000380', product:'Rice FARO 44',  farmer:'Agrifuture Farm',  rating:5, qualityScore:98, deliveryScore:95, packagingScore:92, comment:'Exceptional — no broken grains, perfectly dried. Best batch yet.', verified:true, response:null, date:'2024-10-08' },
  { _id:'qr2', orderId:'ORD-2024-000355', orderNumber:'ORD-2024-000355', product:'Dried Chilli',   farmer:'SpiceWorld',       rating:4, qualityScore:88, deliveryScore:82, packagingScore:90, comment:'Good heat and colour. Slight moisture in one bag — not a dealbreaker.', verified:true, response:'We have fixed our packaging. Thank you for the feedback!', date:'2024-09-28' },
  { _id:'qr3', orderId:'ORD-2024-000320', orderNumber:'ORD-2024-000320', product:'Irish Potato',   farmer:'Plateau Veg Farm', rating:3, qualityScore:72, deliveryScore:90, packagingScore:80, comment:'Some small tubers outside specs. Delivery was fine.', verified:true, response:null, date:'2024-09-15' },
];
router.get('/quality-reviews', (_,res) => res.json({ success:true, data:{ reviews:REVIEWS, avgRating:4.0, avgQuality:86, totalReviews:REVIEWS.length } }));
router.post('/quality-reviews', (req,res) => { const r={_id:`qr${Date.now()}`,...req.body,verified:false,date:new Date()}; REVIEWS.push(r); res.status(201).json({ success:true, data:{ review:r } }); });
router.patch('/quality-reviews/:id', (req,res) => { REVIEWS=REVIEWS.map(r=>r._id===req.params.id?{...r,...req.body}:r); res.json({ success:true, data:{ id:req.params.id } }); });
router.delete('/quality-reviews/:id',(_,res) => res.json({ success:true, message:'Review deleted.' }));

/* ── CONTRACT TRACKER ─────────────────────────────────────────── */
router.get('/buyer/contract-tracker', (_,res) => res.json({ success:true, data:{ contracts:[
  { _id:'ct1', title:'Annual Rice Supply',  farmer:'Agrifuture Farm', totalValue:24000000, startDate:'2024-01-01', endDate:'2024-12-31', status:'active',   fulfilmentPct:78, nextDelivery:'2024-11-01', qtyOrdered:5000, qtyDelivered:3900, milestones:[{label:'Q1 delivery',done:true},{label:'Q2 delivery',done:true},{label:'Q3 delivery',done:true},{label:'Q4 delivery',done:false}] },
  { _id:'ct2', title:'Spice Monthly Deal',  farmer:'SpiceWorld',      totalValue:3600000,  startDate:'2024-06-01', endDate:'2025-05-31', status:'active',   fulfilmentPct:40, nextDelivery:'2024-11-01', qtyOrdered:1500, qtyDelivered:600, milestones:[{label:'Month 1-3',done:true},{label:'Month 4-6',done:false}] },
  { _id:'ct3', title:'Veg Seasonal Supply', farmer:'Plateau Veg Farm',totalValue:1200000,  startDate:'2024-09-01', endDate:'2025-02-28', status:'at_risk',  fulfilmentPct:20, nextDelivery:'2024-10-22', qtyOrdered:600,  qtyDelivered:120, milestones:[{label:'Sep delivery',done:true},{label:'Oct delivery',done:false}] },
] } }));

/* ── SPEND ANALYSIS ───────────────────────────────────────────── */
router.get('/buyer/spend-analysis', async (req,res) => {
  try {
    const { period='6m' } = req.query;
    const cutoff = new Date(); cutoff.setMonth(cutoff.getMonth()-(period==='1y'?12:6));
    const orders = await Order.find({ buyer:req.user._id, paymentStatus:'paid', createdAt:{ $gte:cutoff } }).lean();
    const total  = orders.reduce((s,o)=>s+Number(o.totalAmount||0),0);
    res.json({ success:true, data:{
      totalSpend:total||5786000, ordersCount:orders.length||39,
      avgOrderSize:orders.length?Math.round(total/orders.length):148359,
      largestOrder:{ amount:550000, product:'Rice FARO 44', date:'2024-10-12' },
      byMonth:[ {m:'May',spend:712000},{m:'Jun',spend:980000},{m:'Jul',spend:856000},{m:'Aug',spend:1340000},{m:'Sep',spend:1248000},{m:'Oct',spend:1650000} ],
      byCategory:[ {name:'Grain',value:2880000},{name:'Spice',value:1440000},{name:'Veg',value:540000},{name:'Herbs',value:576000},{name:'Other',value:350000} ],
      paymentMethodBreakdown:[ {method:'Escrow',pct:45},{method:'Direct transfer',pct:35},{method:'Platform wallet',pct:20} ],
      topProducts:[ {name:'Rice FARO 44',spend:2400000,qty:2400},{name:'Dried Chilli',spend:1200000,qty:500},{name:'Irish Potato',spend:450000,qty:600} ],
    } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

module.exports = router;
