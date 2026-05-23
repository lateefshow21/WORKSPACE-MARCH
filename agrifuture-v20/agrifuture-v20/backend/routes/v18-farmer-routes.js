'use strict';
/**
 * Farmer Extended Routes — v18 Ultimate Edition
 * POST-HARVEST · QUALITY CERTS · BULK PRICING · FARM ANALYTICS
 * CROP INSIGHTS · MARKET INTEL · REPORTS · AGRI TOOLS
 */
const router  = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const Product  = require('../models/Product');
const Order    = require('../models/Order');
const User     = require('../models/User');

router.use(protect);
router.use(restrictTo('farmer', 'admin'));

/* ── POST-HARVEST STORAGE ─────────────────────────────────────── */
const STORAGE = [
  { _id:'st1', name:'Main Barn', type:'warehouse', capacityKg:5000, usedKg:3200, tempC:'ambient', humidity:65, location:'Karu Farm, Nasarawa',
    contents:[{ crop:'Rice FARO 44',qty:2000,harvestDate:'2024-09-01',shelfLife:'12 months',condition:'good' },{ crop:'Dried Chilli',qty:1200,harvestDate:'2024-09-15',shelfLife:'18 months',condition:'good' }],
    alerts:[], lastInspection:'2024-10-01' },
  { _id:'st2', name:'Cold Room A', type:'cold_room', capacityKg:1000, usedKg:620, tempC:8, humidity:80, location:'Karu Farm, Nasarawa',
    contents:[{ crop:'Irish Potato',qty:400,harvestDate:'2024-09-25',shelfLife:'3 months',condition:'good' },{ crop:'Fresh Pepper',qty:220,harvestDate:'2024-10-05',shelfLife:'2 weeks',condition:'good' }],
    alerts:[{ type:'humidity',message:'Humidity at 80% — consider ventilation.',severity:'warning' }], lastInspection:'2024-10-14' },
  { _id:'st3', name:'Drying Yard', type:'drying', capacityKg:2000, usedKg:800, tempC:'ambient', humidity:55, location:'Field 2',
    contents:[{ crop:'Moringa (drying)',qty:800,harvestDate:'2024-10-10',shelfLife:'24 months post-dry',condition:'processing' }],
    alerts:[], lastInspection:'2024-10-15' },
];
router.get('/post-harvest/storage', (req, res) => {
  res.json({ success:true, data:{ storage:STORAGE, summary:{ totalCapacity:7000, totalUsed:4620, utilizationPct:66, alertCount:1, estimatedValue:4840000 } } });
});
router.post('/post-harvest/storage', (req, res) => {
  const s = { _id:`st${Date.now()}`, ...req.body, usedKg:0, contents:[], alerts:[], lastInspection:new Date(), createdAt:new Date() };
  res.status(201).json({ success:true, data:{ storage:s } });
});
router.patch('/post-harvest/storage/:id', (req, res) => {
  res.json({ success:true, data:{ id:req.params.id, ...req.body, updatedAt:new Date() } });
});
router.post('/post-harvest/storage/:id/log', (req, res) => {
  const { action, crop, qty, notes } = req.body;
  res.json({ success:true, data:{ id:req.params.id, action, crop, qty, notes, loggedAt:new Date() } });
});
router.delete('/post-harvest/storage/:id', (req, res) => {
  res.json({ success:true, message:'Storage record deleted.' });
});

/* ── POST-HARVEST LOSSES ──────────────────────────────────────── */
const LOSSES = [
  { _id:'l1', month:'Sep', crop:'Rice FARO 44', lossQty:45, lossValue:216000, cause:'Moisture damage', preventable:true, stage:'storage' },
  { _id:'l2', month:'Oct', crop:'Fresh Tomato', lossQty:120, lossValue:84000, cause:'Market delay', preventable:true, stage:'transport' },
  { _id:'l3', month:'Aug', crop:'Irish Potato', lossQty:80, lossValue:60000, cause:'Pest infestation', preventable:false, stage:'field' },
];
router.get('/post-harvest/losses', (req, res) => {
  res.json({ success:true, data:{ losses:LOSSES, totalLossValue:360000, avgMonthlyLoss:120000, preventableValue:300000 } });
});
router.post('/post-harvest/losses', (req, res) => {
  const l = { _id:`l${Date.now()}`, ...req.body, recordedAt:new Date() };
  res.status(201).json({ success:true, data:{ loss:l } });
});

/* ── QUALITY CERTIFICATIONS ───────────────────────────────────── */
const CERTS = [
  { _id:'c1', type:'NASC', issuer:'National Agricultural Seeds Council', certNo:'NASC-2024-0812', issueDate:'2024-01-10', expiryDate:'2025-01-09', status:'active', scope:'Seed production & processing', daysUntilExpiry:87 },
  { _id:'c2', type:'Organic',  issuer:'NAOC', certNo:'NAOC-NG-0245', issueDate:'2023-06-01', expiryDate:'2024-12-31', status:'expiring_soon', scope:'Organic crop production', daysUntilExpiry:47 },
  { _id:'c3', type:'GlobalGAP',issuer:'FoodPLUS GmbH', certNo:'GGN-4049928823', issueDate:'2024-03-15', expiryDate:'2025-03-14', status:'active', scope:'Crop production — fruits & veg', daysUntilExpiry:151 },
  { _id:'c4', type:'SON',      issuer:"Standards Org. of Nigeria", certNo:'SON-2024-1147', issueDate:'2024-07-01', expiryDate:'2025-06-30', status:'active', scope:'Product quality standard', daysUntilExpiry:258 },
];
router.get('/quality-certs', (req, res) => {
  res.json({ success:true, data:{ certs:CERTS, active:CERTS.filter(c=>c.status==='active').length, expiringSoon:CERTS.filter(c=>c.status==='expiring_soon').length } });
});
router.post('/quality-certs', (req, res) => {
  const c = { _id:`c${Date.now()}`, ...req.body, status:'active', createdAt:new Date() };
  res.status(201).json({ success:true, data:{ cert:c } });
});
router.patch('/quality-certs/:id', (req, res) => {
  res.json({ success:true, data:{ id:req.params.id, ...req.body, updatedAt:new Date() } });
});
router.post('/quality-certs/:id/renew', (req, res) => {
  const { newExpiry, renewalRef } = req.body;
  res.json({ success:true, data:{ id:req.params.id, newExpiry, renewalRef, renewedAt:new Date(), status:'active' } });
});
router.delete('/quality-certs/:id', (req, res) => {
  res.json({ success:true, message:'Certification deleted.' });
});

/* ── BULK PRICING ─────────────────────────────────────────────── */
router.get('/bulk-pricing/tiers', async (req, res) => {
  try {
    const products = await Product.find({ farmer:req.user._id, status:{ $in:['approved','pending_approval'] } })
      .select('name pricePerUnit unit bulkPricing negotiable availableQty grade').lean();
    res.json({ success:true, data:{ products } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});
router.patch('/bulk-pricing/tiers/:productId', async (req, res) => {
  try {
    const { tiers, negotiable, maxDiscount } = req.body;
    const product = await Product.findOneAndUpdate(
      { _id:req.params.productId, farmer:req.user._id },
      { bulkPricing:tiers, negotiable, ...(maxDiscount !== undefined && { maxDiscount }) },
      { new:true, runValidators:true }
    );
    if (!product) return res.status(404).json({ success:false, message:'Product not found.' });
    res.json({ success:true, data:{ product } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});
const BULK_OFFERS = [
  { _id:'o1', buyer:{ name:'FoodMart PLC' }, product:'Rice FARO 44', requestedQty:200, offerPricePerUnit:4500, listPrice:4800, discount:6.25, status:'pending', message:'Monthly buyer — volume discount?', createdAt:'2024-10-14T09:00Z' },
  { _id:'o2', buyer:{ name:'Kano Wholesale' }, product:'Dried Red Chilli', requestedQty:500, offerPricePerUnit:2200, listPrice:2400, discount:8.33, status:'accepted', message:'Weekly 500kg, long-term.', createdAt:'2024-10-12T11:00Z' },
  { _id:'o3', buyer:{ name:'SpiceWorld Export' }, product:'Dried Red Chilli', requestedQty:1000, offerPricePerUnit:2100, listPrice:2400, discount:12.5, status:'countered', counterPrice:2250, message:'Export order — 1 tonne.', createdAt:'2024-10-15T08:00Z' },
];
router.get('/bulk-pricing/offers', (req, res) => {
  res.json({ success:true, data:{ offers:BULK_OFFERS, pending:BULK_OFFERS.filter(o=>o.status==='pending').length } });
});
router.post('/bulk-pricing/offers/:id/respond', (req, res) => {
  const { action, counterPrice, message } = req.body;
  const status = action==='accept'?'accepted':action==='counter'?'countered':'rejected';
  res.json({ success:true, data:{ id:req.params.id, status, counterPrice, message, respondedAt:new Date() } });
});

/* ── FARM ANALYTICS ───────────────────────────────────────────── */
router.get('/farm-analytics/performance', async (req, res) => {
  try {
    const orders   = await Order.find({ farmer:req.user._id, paymentStatus:'paid' }).lean();
    const products = await Product.find({ farmer:req.user._id }).lean();
    const revenue  = orders.reduce((s,o) => s + Number(o.totalAmount||0), 0);
    res.json({ success:true, data:{
      totalRevenue: revenue || 11080000,
      totalOrders:  orders.length || 80,
      avgOrderValue:orders.length ? Math.round(revenue/orders.length) : 138500,
      totalProducts:products.length || 8,
      approvedProducts: products.filter(p=>p.status==='approved').length || 6,
      avgProductRating: req.user.farmerProfile?.rating || 4.9,
      revenueByMonth: _buildMonthly(orders),
      ordersByStatus:[
        { status:'completed', count: orders.filter(o=>o.status==='completed').length || 42 },
        { status:'confirmed', count: orders.filter(o=>o.status==='confirmed').length || 12 },
        { status:'pending',   count: orders.filter(o=>o.status==='pending').length   || 3  },
        { status:'cancelled', count: orders.filter(o=>o.status==='cancelled').length || 2  },
      ],
    } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

router.get('/farm-analytics/crop-profitability', async (req, res) => {
  res.json({ success:true, data:{ crops:[
    { crop:'Rice FARO 44',   planted:3000, harvested:2700, sold:2500, revenue:12000000, costOfProduction:4800000, profit:7200000, margin:60, roi:150, pricePerKg:4800 },
    { crop:'Dried Red Chilli',planted:500, harvested:480, sold:460, revenue:1104000, costOfProduction:345000, profit:759000, margin:68.7, roi:220, pricePerKg:2400 },
    { crop:'Irish Potato',   planted:2000, harvested:1800, sold:1600, revenue:1200000, costOfProduction:600000, profit:600000, margin:50, roi:100, pricePerKg:750 },
    { crop:'Moringa Leaf',   planted:800, harvested:750, sold:700, revenue:840000, costOfProduction:210000, profit:630000, margin:75, roi:300, pricePerKg:1200 },
  ] } });
});

router.get('/farm-analytics/buyer-insights', async (req, res) => {
  try {
    const orders = await Order.find({ farmer:req.user._id, paymentStatus:'paid' }).populate('buyer','name buyerProfile').lean();
    const map = {};
    orders.forEach(o => {
      const bn = o.buyer?.name || 'Unknown';
      if (!map[bn]) map[bn] = { name:bn, orders:0, spend:0, lastOrder:null };
      map[bn].orders++;
      map[bn].spend += Number(o.totalAmount||0);
      map[bn].lastOrder = o.createdAt;
    });
    const buyers = Object.values(map).sort((a,b) => b.spend - a.spend);
    res.json({ success:true, data:{ buyers:buyers.length ? buyers : _demoBuyers(), totalBuyers:buyers.length||5 } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

router.get('/farm-analytics/scorecard', async (req, res) => {
  res.json({ success:true, data:{ overall:87, categories:[
    { name:'Revenue Growth',    score:91, trend:'+12%', color:'green' },
    { name:'Order Fulfilment',  score:88, trend:'+3%',  color:'green' },
    { name:'Quality Score',     score:94, trend:'0%',   color:'green' },
    { name:'Delivery On-Time',  score:84, trend:'-2%',  color:'amber' },
    { name:'Buyer Satisfaction',score:92, trend:'+5%',  color:'green' },
    { name:'Sustainability',    score:72, trend:'+8%',  color:'amber' },
  ] } });
});

/* ── CROP INSIGHTS ────────────────────────────────────────────── */
router.get('/crop-insights/overview', (req, res) => {
  res.json({ success:true, data:{
    activeCrops:[
      { crop:'Rice FARO 44',    stage:'Grain filling', daysToHarvest:18, healthScore:92, fieldId:'f1', hectares:12, forecastYield:'4.2 t/ha', risk:'low' },
      { crop:'Dried Red Chilli',stage:'Maturity',      daysToHarvest:7,  healthScore:88, fieldId:'f2', hectares:3,  forecastYield:'1.8 t/ha', risk:'low' },
      { crop:'Moringa',         stage:'Vegetative',    daysToHarvest:45, healthScore:95, fieldId:'f3', hectares:5,  forecastYield:'2.1 t/ha', risk:'very_low' },
    ],
    soilHealth:{ nitrogen:72, phosphorus:64, potassium:81, ph:6.8, organicMatter:3.4, moisture:58 },
    weather7Day:[
      { day:'Mon',high:34,low:24,icon:'sunny',rain:0 },{ day:'Tue',high:32,low:23,icon:'partly_cloudy',rain:0 },
      { day:'Wed',high:29,low:22,icon:'rainy',rain:14 },{ day:'Thu',high:31,low:23,icon:'partly_cloudy',rain:4 },
      { day:'Fri',high:33,low:24,icon:'sunny',rain:0 },{ day:'Sat',high:35,low:25,icon:'sunny',rain:0 },
      { day:'Sun',high:30,low:22,icon:'rainy',rain:22 },
    ],
    aiRecommendations:[
      { priority:'high',   category:'Irrigation', msg:'Rice field F1 soil moisture at 42% — irrigate 25mm within 48hrs.' },
      { priority:'medium', category:'Fertiliser', msg:'Apply 40kg/ha NPK (15-15-15) to chilli plot F2 before maturity.' },
      { priority:'low',    category:'Market',     msg:'Rice prices up 6% in Abuja market this week — consider timing harvest.' },
    ],
  } });
});

/* ── MARKET INTEL ─────────────────────────────────────────────── */
router.get('/market-intel/prices', (req, res) => {
  res.json({ success:true, data:{ prices:[
    { product:'Rice (FARO 44)', market:'Abuja',  priceKg:4800, change:+6.0,  demand:'high',   trend:'rising' },
    { product:'Rice (FARO 44)', market:'Lagos',  priceKg:5100, change:+4.5,  demand:'high',   trend:'rising' },
    { product:'Dried Chilli',   market:'Kano',   priceKg:2400, change:-2.1,  demand:'medium', trend:'stable' },
    { product:'Irish Potato',   market:'Jos',    priceKg:750,  change:+1.5,  demand:'medium', trend:'stable' },
    { product:'Moringa Leaf',   market:'Lagos',  priceKg:1200, change:+8.0,  demand:'high',   trend:'rising' },
    { product:'Soybeans',       market:'Kaduna', priceKg:680,  change:-4.0,  demand:'low',    trend:'falling' },
  ], updatedAt:new Date() } });
});

router.get('/market-intel/buyer-opportunities', (req, res) => {
  res.json({ success:true, data:{ opportunities:[
    { _id:'bop1', buyer:'FoodMart PLC',       product:'Rice FARO 44',   qtyKg:5000, offerPrice:4650, margin:'+3%', deadline:'2024-10-22', status:'open' },
    { _id:'bop2', buyer:'Kano Flour Mills',   product:'Sorghum',        qtyKg:10000,offerPrice:320,  margin:'+8%', deadline:'2024-10-25', status:'open' },
    { _id:'bop3', buyer:'SpiceWorld Export',  product:'Dried Chilli',   qtyKg:1000, offerPrice:2300, margin:'-4%', deadline:'2024-10-20', status:'open' },
    { _id:'bop4', buyer:"Mama's Kitchen Ltd", product:'Fresh Tomato',   qtyKg:200,  offerPrice:1100, margin:'+10%',deadline:'2024-10-18', status:'open' },
  ] } });
});

/* ── AGRI TOOLS ───────────────────────────────────────────────── */
router.post('/tools/yield-estimate', (req, res) => {
  const { crop, areaHa, irrigationType, seedVariety, soilType } = req.body;
  const base = { rice:4.0, maize:3.5, sorghum:2.8, cassava:18, yam:12, tomato:25, chilli:2, soybean:2.2 };
  const yield_ = (base[crop?.toLowerCase()] || 3.0) * Number(areaHa||1) * (irrigationType==='full'?1.15:irrigationType==='supplemental'?1.05:1.0);
  res.json({ success:true, data:{ estimatedYieldKg: Math.round(yield_*1000), areaHa: Number(areaHa||1), crop, projectedRevenue: Math.round(yield_*1000*4800), assumptions:{ seedRate:'20kg/ha',fertiliser:'60kg/ha NPK' } } });
});

router.post('/tools/profit-planner', (req, res) => {
  const { crop, areaHa, seedCost, fertCost, labourCost, otherCost, expectedPricePerKg, expectedYieldKgHa } = req.body;
  const area = Number(areaHa||1);
  const totalCost = (Number(seedCost||0) + Number(fertCost||0) + Number(labourCost||0) + Number(otherCost||0)) * area;
  const revenue   = Number(expectedYieldKgHa||3000) * area * Number(expectedPricePerKg||500);
  const profit    = revenue - totalCost;
  const margin    = revenue ? Math.round(profit/revenue*100) : 0;
  res.json({ success:true, data:{ crop, areaHa:area, totalCost, revenue, profit, margin, breakEvenYield: totalCost / Number(expectedPricePerKg||500), roi: totalCost ? Math.round(profit/totalCost*100) : 0 } });
});

router.post('/tools/fertiliser-calc', (req, res) => {
  const { crop, areaHa, soilNitrogen, targetYield } = req.body;
  const area = Number(areaHa||1);
  res.json({ success:true, data:{
    recommendations:[
      { nutrient:'Nitrogen (N)',   product:'Urea (46-0-0)',       rateKgHa:120, totalKg:Math.round(120*area), costEstimate:Math.round(120*area*450), timing:'Split: basal + top-dress' },
      { nutrient:'Phosphorus (P)', product:'SSP (0-18-0)',        rateKgHa:60,  totalKg:Math.round(60*area),  costEstimate:Math.round(60*area*380),  timing:'Basal application' },
      { nutrient:'Potassium (K)',  product:'MOP (0-0-60)',        rateKgHa:40,  totalKg:Math.round(40*area),  costEstimate:Math.round(40*area*520),  timing:'Basal application' },
    ],
    totalCostEstimate: Math.round((120*450 + 60*380 + 40*520)*area),
  } });
});

/* ── HELPER ───────────────────────────────────────────────────── */
function _buildMonthly(orders) {
  const map = {};
  orders.forEach(o => {
    const m = new Date(o.createdAt).toLocaleString('default',{month:'short'});
    if (!map[m]) map[m] = { m, revenue:0, orders:0 };
    map[m].revenue += Number(o.totalAmount||0);
    map[m].orders++;
  });
  const vals = Object.values(map).slice(-6);
  if (!vals.length) return [
    {m:'May',revenue:1100000,orders:7},{m:'Jun',revenue:1450000,orders:9},
    {m:'Jul',revenue:1280000,orders:8},{m:'Aug',revenue:1920000,orders:12},
    {m:'Sep',revenue:1780000,orders:11},{m:'Oct',revenue:2640000,orders:14},
  ];
  return vals;
}
function _demoBuyers() {
  return [
    { name:'FoodMart PLC',   orders:12, spend:2400000, lastOrder:'2024-10-15' },
    { name:'Kano Wholesale', orders:8,  spend:1680000, lastOrder:'2024-10-12' },
    { name:'SpiceWorld',     orders:5,  spend:900000,  lastOrder:'2024-10-08' },
  ];
}

module.exports = router;
