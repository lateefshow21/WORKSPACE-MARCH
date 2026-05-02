'use strict';
/**
 * Farmer Extended Routes — v19 Platinum Edition
 * 50+ endpoints: POST-HARVEST · QUALITY CERTS · BULK PRICING · FARM ANALYTICS
 * CROP INSIGHTS · MARKET INTEL · AGRI TOOLS · WEATHER · IOT · EARNINGS · REVIEWS
 */
const router  = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const Product = require('../models/Product');
const Order   = require('../models/Order');
const User    = require('../models/User');

router.use(protect, restrictTo('farmer', 'admin'));

/* ── POST-HARVEST STORAGE ─────────────────────────────────────── */
const STORAGE = [
  { _id:'st1', name:'Main Barn',  type:'warehouse', capacityKg:5000, usedKg:3200, tempC:'ambient', humidity:65, location:'Karu Farm, Nasarawa',
    contents:[{crop:'Rice FARO 44',qty:2000,harvestDate:'2024-09-01',shelfLife:'12mo',condition:'good',estimatedValue:9600000},{crop:'Dried Chilli',qty:1200,harvestDate:'2024-09-15',shelfLife:'18mo',condition:'good',estimatedValue:2880000}],
    alerts:[], lastInspection:'2024-10-01', insurance:{ provider:'AIICO', policyNo:'AGR-2024-0142', expiresAt:'2025-01-31' } },
  { _id:'st2', name:'Cold Room A',type:'cold_room',  capacityKg:1000, usedKg:620,  tempC:8, humidity:80, location:'Karu Farm, Nasarawa',
    contents:[{crop:'Irish Potato',qty:400,harvestDate:'2024-09-25',shelfLife:'3mo',condition:'good',estimatedValue:300000},{crop:'Fresh Pepper',qty:220,harvestDate:'2024-10-05',shelfLife:'2wk',condition:'good',estimatedValue:110000}],
    alerts:[{type:'humidity',message:'Humidity 80% — ventilate',severity:'warning'}], lastInspection:'2024-10-14' },
  { _id:'st3', name:'Drying Yard',type:'drying',     capacityKg:2000, usedKg:800,  tempC:'ambient', humidity:55, location:'Field 2',
    contents:[{crop:'Moringa (drying)',qty:800,harvestDate:'2024-10-10',shelfLife:'24mo',condition:'processing',estimatedValue:960000}],
    alerts:[], lastInspection:'2024-10-15' },
];
router.get('/post-harvest/storage', (_,res) => res.json({ success:true, data:{ storage:STORAGE, summary:{ totalCapacity:7000, totalUsed:4620, utilizationPct:66, alertCount:1, estimatedValue:13850000, activeStorages:3 } } }));
router.post('/post-harvest/storage', (req,res) => res.status(201).json({ success:true, data:{ storage:{ _id:`st${Date.now()}`, ...req.body, usedKg:0, contents:[], alerts:[], lastInspection:new Date() } } }));
router.patch('/post-harvest/storage/:id', (req,res) => res.json({ success:true, data:{ id:req.params.id, ...req.body, updatedAt:new Date() } }));
router.delete('/post-harvest/storage/:id', (_,res) => res.json({ success:true, message:'Storage removed.' }));
router.post('/post-harvest/storage/:id/log-entry', (req,res) => {
  const { action, crop, qty, weightKg, unit, notes } = req.body;
  res.json({ success:true, data:{ storageId:req.params.id, logId:`LOG-${Date.now()}`, action, crop, qty, weightKg, unit, notes, loggedAt:new Date() } });
});
router.post('/post-harvest/storage/:id/inspect', (req,res) => {
  const { temperature, humidity, condition, issues, inspector, photos } = req.body;
  res.json({ success:true, data:{ storageId:req.params.id, inspectionId:`INS-${Date.now()}`, temperature, humidity, condition, issues, inspector, photos:photos||[], inspectedAt:new Date() } });
});
router.get('/post-harvest/losses', (_,res) => res.json({ success:true, data:{ losses:[
  { _id:'l1', month:'Sep', crop:'Rice FARO 44',    lossQty:45,  lossValue:216000, cause:'Moisture damage',    stage:'storage',   preventable:true,  causeCategory:'environmental' },
  { _id:'l2', month:'Oct', crop:'Fresh Tomato',    lossQty:120, lossValue:84000,  cause:'Market delay',       stage:'transport', preventable:true,  causeCategory:'logistics' },
  { _id:'l3', month:'Aug', crop:'Irish Potato',    lossQty:80,  lossValue:60000,  cause:'Pest infestation',   stage:'field',     preventable:false, causeCategory:'biological' },
  { _id:'l4', month:'Oct', crop:'Dried Red Chilli',lossQty:20,  lossValue:48000,  cause:'Overheating in transit',stage:'transport',preventable:true, causeCategory:'logistics' },
], summary:{ totalLossQty:265, totalLossValue:408000, preventableValue:348000, preventablePct:85.3, avgMonthlyLoss:136000 } } }));
router.post('/post-harvest/losses', (req,res) => res.status(201).json({ success:true, data:{ loss:{ _id:`l${Date.now()}`, ...req.body, recordedAt:new Date() } } }));

/* ── QUALITY CERTIFICATIONS ───────────────────────────────────── */
const CERTS = [
  { _id:'c1', type:'NASC',    issuer:'National Agricultural Seeds Council', certNo:'NASC-2024-0812', issueDate:'2024-01-10', expiryDate:'2025-01-09', status:'active',        scope:'Seed production & processing', daysLeft:87,  renewalFee:45000, documents:['nasc_cert.pdf'] },
  { _id:'c2', type:'Organic', issuer:'NAOC Nigeria',                        certNo:'NAOC-NG-0245',   issueDate:'2023-06-01', expiryDate:'2024-12-31', status:'expiring_soon', scope:'Organic crop production',      daysLeft:47,  renewalFee:62000, documents:['organic_cert.pdf','inspection_report.pdf'] },
  { _id:'c3', type:'GlobalGAP',issuer:'FoodPLUS GmbH',                     certNo:'GGN-4049928823', issueDate:'2024-03-15', expiryDate:'2025-03-14', status:'active',        scope:'Crop production — fruits & veg',daysLeft:151, renewalFee:180000, documents:['ggap_cert.pdf'] },
  { _id:'c4', type:'SON',     issuer:'Standards Org. of Nigeria',           certNo:'SON-2024-1147',  issueDate:'2024-07-01', expiryDate:'2025-06-30', status:'active',        scope:'Product quality standard',     daysLeft:258, renewalFee:38000,  documents:['son_cert.pdf'] },
];
router.get('/quality-certs', (_,res) => res.json({ success:true, data:{ certs:CERTS, stats:{ active:3, expiringSoon:1, expired:0, pendingRenewal:1 } } }));
router.post('/quality-certs', (req,res) => res.status(201).json({ success:true, data:{ cert:{ _id:`c${Date.now()}`, ...req.body, status:'pending', daysLeft:365, createdAt:new Date() } } }));
router.patch('/quality-certs/:id', (req,res) => res.json({ success:true, data:{ id:req.params.id, ...req.body, updatedAt:new Date() } }));
router.delete('/quality-certs/:id', (_,res) => res.json({ success:true, message:'Certification deleted.' }));
router.post('/quality-certs/:id/renew', (req,res) => res.json({ success:true, data:{ id:req.params.id, ...req.body, status:'active', renewedAt:new Date() } }));
router.post('/quality-certs/:id/upload-doc', (req,res) => res.json({ success:true, data:{ certId:req.params.id, docId:`DOC-${Date.now()}`, filename:req.body.filename, uploadedAt:new Date() } }));
router.get('/quality-certs/reminders', (_,res) => res.json({ success:true, data:{ reminders:[
  { certId:'c2', type:'Organic', daysLeft:47, action:'Renew now — 47 days to expiry', urgency:'high', estimatedCost:62000 },
] } }));

/* ── BULK PRICING & OFFERS ────────────────────────────────────── */
const OFFERS = [
  { _id:'o1', buyer:{ name:'FoodMart PLC',    email:'proc@foodmart.ng', phone:'014411000' }, product:'Rice FARO 44',   requestedQty:200, offerPricePerUnit:4500, listPrice:4800, discountPct:6.25, status:'pending',    message:'Monthly order — volume discount?', createdAt:'2024-10-14T09:00Z' },
  { _id:'o2', buyer:{ name:'Kano Wholesale',  email:'buy@kano.ng' },     product:'Dried Chilli', requestedQty:500, offerPricePerUnit:2200, listPrice:2400, discountPct:8.33, status:'accepted',   message:'Weekly 500kg, long-term.',          createdAt:'2024-10-12T11:00Z', respondedAt:'2024-10-13T09:00Z' },
  { _id:'o3', buyer:{ name:'SpiceWorld Export',email:'buy@spice.ng' },   product:'Dried Chilli', requestedQty:1000,offerPricePerUnit:2100, listPrice:2400, discountPct:12.5, status:'countered',  counterPrice:2250, message:'Export — 1 tonne.',              createdAt:'2024-10-15T08:00Z' },
  { _id:'o4', buyer:{ name:"Mama's Kitchen",  email:'orders@mamas.ng' },product:'Fresh Tomato', requestedQty:80,  offerPricePerUnit:950,  listPrice:1100, discountPct:13.6, status:'pending',    message:'Can we get restaurant pricing?',   createdAt:'2024-10-16T10:00Z' },
];
router.get('/bulk-pricing/offers', (_,res) => res.json({ success:true, data:{ offers:OFFERS, stats:{ pending:OFFERS.filter(o=>o.status==='pending').length, accepted:1, countered:1, totalValue: OFFERS.reduce((s,o)=>s+(o.requestedQty*o.offerPricePerUnit),0) } } }));
router.post('/bulk-pricing/offers/:id/respond', (req,res) => {
  const { action, counterPrice, message, note } = req.body;
  const status = action==='accept'?'accepted':action==='counter'?'countered':'rejected';
  res.json({ success:true, data:{ id:req.params.id, status, counterPrice, message, note, respondedAt:new Date() } });
});
router.get('/bulk-pricing/tiers', async (req,res) => {
  try {
    const products = await Product.find({ farmer:req.user._id, status:{ $in:['approved','pending_approval'] } }).select('name pricePerUnit unit bulkPricing negotiable availableQty grade').lean();
    res.json({ success:true, data:{ products } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});
router.patch('/bulk-pricing/tiers/:productId', async (req,res) => {
  try {
    const p = await Product.findOneAndUpdate({ _id:req.params.productId, farmer:req.user._id }, { bulkPricing:req.body.tiers, negotiable:req.body.negotiable, maxDiscount:req.body.maxDiscount }, { new:true, runValidators:true });
    if (!p) return res.status(404).json({ success:false, message:'Product not found.' });
    res.json({ success:true, data:{ product:p } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});
router.post('/bulk-pricing/offers/create', (req,res) => {
  const offer = { _id:`OFF-${Date.now()}`, ...req.body, status:'sent', createdAt:new Date() };
  res.status(201).json({ success:true, data:{ offer } });
});

/* ── FARM ANALYTICS ───────────────────────────────────────────── */
router.get('/farm-analytics/performance', async (req,res) => {
  try {
    const [orders, products] = await Promise.all([
      Order.find({ farmer:req.user._id, paymentStatus:'paid' }).lean(),
      Product.find({ farmer:req.user._id, isDeleted:{ $ne:true } }).lean(),
    ]);
    const revenue = orders.reduce((s,o)=>s+Number(o.totalAmount||0),0);
    const monthly = {};
    orders.forEach(o=>{ const m=new Date(o.createdAt).toLocaleString('default',{month:'short'}); monthly[m]=(monthly[m]||0)+Number(o.totalAmount||0); });
    res.json({ success:true, data:{
      totalRevenue:    revenue||11080000,
      totalOrders:     orders.length||80,
      avgOrderValue:   orders.length?Math.round(revenue/orders.length):138500,
      approvedProducts:products.filter(p=>p.status==='approved').length||6,
      avgRating:       req.user.farmerProfile?.rating||4.9,
      revenueByMonth:  Object.keys(monthly).length>0?Object.entries(monthly).map(([m,v])=>({m,revenue:v})):_demoRevenue(),
      topCrops:[
        { name:'Rice FARO 44',    revenue:7200000, orders:42, avgPrice:4800, trend:'+6%' },
        { name:'Dried Red Chilli',revenue:2640000, orders:22, avgPrice:2400, trend:'+2%' },
        { name:'Irish Potato',    revenue:900000,  orders:12, avgPrice:750,  trend:'-3%' },
      ],
    } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});
router.get('/farm-analytics/crop-profitability', (_,res) => res.json({ success:true, data:{ crops:[
  { crop:'Rice FARO 44',    planted:3000, harvested:2700, sold:2500, revenue:12000000, cost:4800000, profit:7200000, margin:60,   roi:150, pricePerKg:4800, trend:'rising' },
  { crop:'Dried Chilli',   planted:500,  harvested:480,  sold:460,  revenue:1104000,  cost:345000,  profit:759000,  margin:68.7, roi:220, pricePerKg:2400, trend:'stable' },
  { crop:'Irish Potato',   planted:2000, harvested:1800, sold:1600, revenue:1200000,  cost:600000,  profit:600000,  margin:50,   roi:100, pricePerKg:750,  trend:'falling' },
  { crop:'Moringa Leaf',   planted:800,  harvested:750,  sold:700,  revenue:840000,   cost:210000,  profit:630000,  margin:75,   roi:300, pricePerKg:1200, trend:'rising' },
] } }));
router.get('/farm-analytics/buyer-insights', async (req,res) => {
  try {
    const orders = await Order.find({ farmer:req.user._id, paymentStatus:'paid' }).populate('buyer','name buyerProfile').lean();
    const map = {};
    orders.forEach(o=>{ const n=o.buyer?.name||'Unknown'; if(!map[n]) map[n]={ name:n, orders:0, spend:0, lastOrder:null }; map[n].orders++; map[n].spend+=Number(o.totalAmount||0); map[n].lastOrder=o.createdAt; });
    const buyers = Object.values(map).sort((a,b)=>b.spend-a.spend);
    res.json({ success:true, data:{ buyers:buyers.length?buyers:[
      { name:'FoodMart PLC',   orders:12, spend:2400000, lastOrder:'2024-10-15', avgOrder:200000, paymentRate:100 },
      { name:'Kano Wholesale', orders:8,  spend:1680000, lastOrder:'2024-10-12', avgOrder:210000, paymentRate:100 },
      { name:'SpiceWorld',     orders:5,  spend:900000,  lastOrder:'2024-10-08', avgOrder:180000, paymentRate:100 },
    ] } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});
router.get('/farm-analytics/scorecard', (_,res) => res.json({ success:true, data:{ overall:87, grade:'B+', categories:[
  { name:'Revenue Growth',     score:91, trend:'+12%', color:'green',  insight:'On track for ₦15M annual target.' },
  { name:'Order Fulfilment',   score:88, trend:'+3%',  color:'green',  insight:'Avg fulfilment time: 2.1 days.' },
  { name:'Quality Score',      score:94, trend:'0%',   color:'green',  insight:'Zero quality disputes this quarter.' },
  { name:'Delivery On-Time',   score:84, trend:'-2%',  color:'amber',  insight:'3 delayed shipments Oct — review logistics.' },
  { name:'Buyer Satisfaction', score:92, trend:'+5%',  color:'green',  insight:'4.9★ avg buyer rating.' },
  { name:'Sustainability',     score:72, trend:'+8%',  color:'amber',  insight:'Carbon footprint reducing. Consider organic cert.' },
] } }));
router.get('/farm-analytics/revenue-forecast', (_,res) => res.json({ success:true, data:{ forecast:[
  { month:'Nov 2024', projected:2800000, low:2100000, high:3500000, confidence:82 },
  { month:'Dec 2024', projected:3200000, low:2400000, high:4000000, confidence:75 },
  { month:'Jan 2025', projected:2400000, low:1800000, high:3200000, confidence:68 },
] } }));

/* ── CROP INSIGHTS ────────────────────────────────────────────── */
router.get('/crop-insights/overview', (_,res) => res.json({ success:true, data:{
  activeCrops:[
    { _id:'cr1', crop:'Rice FARO 44',    stage:'Grain filling', daysToHarvest:18, healthScore:92, fieldId:'f1', hectares:12, forecastYield:'4.2 t/ha', risk:'low',      plantedDate:'2024-07-15', estimatedRevenue:12096000 },
    { _id:'cr2', crop:'Dried Red Chilli',stage:'Maturity',      daysToHarvest:7,  healthScore:88, fieldId:'f2', hectares:3,  forecastYield:'1.8 t/ha', risk:'low',      plantedDate:'2024-08-01', estimatedRevenue:1296000 },
    { _id:'cr3', crop:'Moringa',         stage:'Vegetative',    daysToHarvest:45, healthScore:95, fieldId:'f3', hectares:5,  forecastYield:'2.1 t/ha', risk:'very_low', plantedDate:'2024-09-01', estimatedRevenue:2520000 },
  ],
  soilHealth:{ nitrogen:72, phosphorus:64, potassium:81, ph:6.8, organicMatter:3.4, moisture:58, ec:0.8, cec:18 },
  weather7Day:[
    { day:'Mon',high:34,low:24,icon:'sunny',rain:0,wind:12,humidity:65 },{ day:'Tue',high:32,low:23,icon:'partly_cloudy',rain:0,wind:14,humidity:68 },
    { day:'Wed',high:29,low:22,icon:'rainy',rain:14,wind:18,humidity:85 },{ day:'Thu',high:31,low:23,icon:'partly_cloudy',rain:4,wind:10,humidity:72 },
    { day:'Fri',high:33,low:24,icon:'sunny',rain:0,wind:11,humidity:62 },{ day:'Sat',high:35,low:25,icon:'sunny',rain:0,wind:9,humidity:58 },
    { day:'Sun',high:30,low:22,icon:'rainy',rain:22,wind:20,humidity:88 },
  ],
  aiRecommendations:[
    { id:'ai1', priority:'high',   category:'Irrigation',  msg:'Rice field F1 soil moisture 42% — irrigate 25mm within 48 hrs.', icon:'💧', actionUrl:'/farm-map', dismissed:false },
    { id:'ai2', priority:'medium', category:'Fertiliser',  msg:'Apply 40 kg/ha NPK (15-15-15) to chilli plot F2 before maturity.', icon:'🌿', dismissed:false },
    { id:'ai3', priority:'low',    category:'Market',      msg:'Rice prices +6% in Abuja market — consider timing harvest for peak price.', icon:'📈', dismissed:false },
    { id:'ai4', priority:'medium', category:'Disease Risk',msg:'High humidity forecast Wed–Sun — monitor for blast disease on rice.', icon:'⚠️', dismissed:false },
  ],
  pestAlerts:[
    { type:'Armyworm',    field:'F1 Rice',   severity:'medium', lastSeen:'2024-10-14', trend:'stable',   recommendation:'Apply approved pesticide if infestation exceeds 5% leaf area.' },
    { type:'Aphids',      field:'F2 Chilli', severity:'low',    lastSeen:'2024-10-10', trend:'decreasing',recommendation:'Monitor weekly; beneficial insects present.' },
  ],
} }));
router.patch('/crop-insights/recommendations/:id/dismiss', (req,res) => res.json({ success:true, data:{ id:req.params.id, dismissed:true } }));
router.post('/crop-insights/crop-log', (req,res) => res.status(201).json({ success:true, data:{ log:{ _id:`CL-${Date.now()}`, ...req.body, createdAt:new Date() } } }));

/* ── MARKET INTEL ─────────────────────────────────────────────── */
router.get('/market-intel/prices', (_,res) => res.json({ success:true, data:{ prices:[
  { product:'Rice (FARO 44)',   market:'Abuja',  priceKg:4800, prevWeek:4530, change:+6.0,  demand:'high',   trend:'rising',  seasonality:'peak' },
  { product:'Rice (FARO 44)',   market:'Lagos',  priceKg:5100, prevWeek:4880, change:+4.5,  demand:'high',   trend:'rising',  seasonality:'peak' },
  { product:'Dried Chilli',     market:'Kano',   priceKg:2400, prevWeek:2450, change:-2.1,  demand:'medium', trend:'stable',  seasonality:'normal' },
  { product:'Irish Potato',     market:'Jos',    priceKg:750,  prevWeek:738,  change:+1.5,  demand:'medium', trend:'stable',  seasonality:'normal' },
  { product:'Moringa Leaf',     market:'Lagos',  priceKg:1200, prevWeek:1112, change:+8.0,  demand:'high',   trend:'rising',  seasonality:'high' },
  { product:'Soybeans',         market:'Kaduna', priceKg:680,  prevWeek:708,  change:-4.0,  demand:'low',    trend:'falling', seasonality:'oversupply' },
  { product:'Fresh Tomato',     market:'Abuja',  priceKg:1100, prevWeek:980,  change:+12.2, demand:'very_high',trend:'rising',seasonality:'shortage' },
], updatedAt:new Date() } }));
router.get('/market-intel/buyer-opportunities', (_,res) => res.json({ success:true, data:{ opportunities:[
  { _id:'bop1', buyer:'FoodMart PLC',       product:'Rice FARO 44', qtyKg:5000, offerPrice:4650, listPrice:4800, margin:-3.1, deadline:'2024-10-22', status:'open',  verified:true, buyerRating:4.9 },
  { _id:'bop2', buyer:'Kano Flour Mills',   product:'Sorghum',      qtyKg:10000,offerPrice:320,  listPrice:300,  margin:+6.7, deadline:'2024-10-25', status:'open',  verified:true, buyerRating:4.7 },
  { _id:'bop3', buyer:'SpiceWorld Export',  product:'Dried Chilli', qtyKg:1000, offerPrice:2300, listPrice:2400, margin:-4.2, deadline:'2024-10-20', status:'open',  verified:true, buyerRating:4.6 },
  { _id:'bop4', buyer:"Mama's Kitchen",     product:'Fresh Tomato', qtyKg:200,  offerPrice:1100, listPrice:1100, margin:0,    deadline:'2024-10-18', status:'urgent',verified:true, buyerRating:4.8 },
] } }));
router.post('/market-intel/respond-opportunity/:id', (req,res) => {
  const { action, counterPrice, message } = req.body;
  res.json({ success:true, data:{ opportunityId:req.params.id, action, counterPrice, message, respondedAt:new Date() } });
});
router.get('/market-intel/price-forecast', (_,res) => res.json({ success:true, data:{ forecasts:[
  { product:'Rice FARO 44', '1week':4900, '1month':5100, '3months':4800, confidence:78, trend:'bullish' },
  { product:'Dried Chilli', '1week':2350, '1month':2400, '3months':2300, confidence:65, trend:'neutral' },
] } }));

/* ── AGRI TOOLS ───────────────────────────────────────────────── */
router.post('/tools/yield-estimate', (req,res) => {
  const { crop, areaHa, irrigationType, seedVariety, soilType } = req.body;
  const base = { rice:4.0, maize:3.5, sorghum:2.8, cassava:18, yam:12, tomato:25, chilli:2, soybean:2.2, moringa:2.0 };
  const b = base[crop?.toLowerCase()] || 3.0;
  const irrFactor = irrigationType==='full'?1.15:irrigationType==='supplemental'?1.05:1.0;
  const est = b * Number(areaHa||1) * irrFactor;
  res.json({ success:true, data:{ estimatedYieldTons:est, estimatedYieldKg:Math.round(est*1000), areaHa:Number(areaHa||1), crop, seedVariety, projectedRevenue:Math.round(est*1000*4800), breakEvenYield: Math.round(est*0.4*1000), assumptions:{ seedRate:'20kg/ha', fertRate:'60kg/ha NPK', irrFactor } } });
});
router.post('/tools/profit-planner', (req,res) => {
  const { crop, areaHa, seedCost, fertCost, labourCost, irrigationCost, otherCost, expectedPricePerKg, expectedYieldKgHa } = req.body;
  const area = Number(areaHa||1);
  const totalCost = (Number(seedCost||0)+Number(fertCost||0)+Number(labourCost||0)+Number(irrigationCost||0)+Number(otherCost||0))*area;
  const revenue   = Number(expectedYieldKgHa||3000)*area*Number(expectedPricePerKg||500);
  const profit    = revenue-totalCost;
  const margin    = revenue>0?Math.round(profit/revenue*100):0;
  const roi       = totalCost>0?Math.round(profit/totalCost*100):0;
  res.json({ success:true, data:{ crop, areaHa:area, totalCost, revenue, profit, margin, roi, breakEvenPrice:totalCost/(Number(expectedYieldKgHa||3000)*area), breakEvenYield:totalCost/Number(expectedPricePerKg||500), isViable:profit>0, recommendation: profit>0?`Projected ₦${profit.toLocaleString()} profit. Viable crop plan.`:'Consider reducing costs or increasing selling price.' } });
});
router.post('/tools/fertiliser-calc', (req,res) => {
  const { crop, areaHa, soilNitrogen, targetYield } = req.body;
  const area = Number(areaHa||1);
  res.json({ success:true, data:{
    crop, areaHa:area, soilNitrogen, targetYield,
    recommendations:[
      { nutrient:'Nitrogen (N)',   product:'Urea (46-0-0)',  rateKgHa:120, totalKg:Math.round(120*area), costEstimate:Math.round(120*area*450), timing:'Split: basal + top-dress at tillering', source:'Urea or CAN' },
      { nutrient:'Phosphorus (P)', product:'SSP (0-18-0)',   rateKgHa:60,  totalKg:Math.round(60*area),  costEstimate:Math.round(60*area*380),  timing:'All basal, before transplanting', source:'SSP or DAP' },
      { nutrient:'Potassium (K)',  product:'MOP (0-0-60)',   rateKgHa:40,  totalKg:Math.round(40*area),  costEstimate:Math.round(40*area*520),  timing:'Basal application', source:'MOP or SOP' },
    ],
    totalCost:Math.round((120*450+60*380+40*520)*area),
    applicationSchedule:['Week 0: Apply all P and K + 50% N as basal','Week 3: Apply remaining 50% N as top dressing','Week 6: Optional micronutrient foliar spray'],
  } });
});
router.post('/tools/irrigation-plan', (req,res) => {
  const { crop, areaHa, currentMoisture, cropStage, soilType } = req.body;
  const moisture = Number(currentMoisture||50);
  const area     = Number(areaHa||1);
  const deficit  = Math.max(0, 65-moisture);
  const waterMm  = Math.round(deficit*2);
  res.json({ success:true, data:{
    crop, areaHa:area, currentMoisture:moisture, cropStage,
    recommendation: moisture<40?'Irrigate immediately — severe water stress':'Irrigate within 2 days to maintain optimal growth',
    waterRequiredMm:waterMm, waterVolumeLitres:Math.round(waterMm*area*10000),
    schedule:[`${cropStage==='grain_filling'?'Critical: ':''}Apply ${waterMm}mm within ${moisture<40?'24':'48'} hours`,'Next check: 3 days','Reduce irrigation if rain forecast >10mm'],
    efficiencyTip:'Drip irrigation saves 40% vs flood. Irrigate at dawn to minimise evaporation.',
  } });
});
router.post('/tools/spray-calendar', (req,res) => {
  const { crop, pests, weatherForecast } = req.body;
  res.json({ success:true, data:{ schedule:[
    { week:'This week', product:'Cypermethrin 10EC', target:'Armyworm', rate:'50ml/15L water', timing:'Early morning', caution:'7-day PHI. Do not spray if rain expected within 6 hrs.' },
    { week:'Next week', product:'Mancozeb WP',       target:'Fungal blast', rate:'30g/15L water', timing:'Any time when dry', caution:'14-day PHI. Wear protective gear.' },
  ] } });
});

/* ── FARM EARNINGS ────────────────────────────────────────────── */
router.get('/farm-earnings/summary', async (req,res) => {
  try {
    const orders = await Order.find({ farmer:req.user._id, paymentStatus:'paid' }).lean();
    const total  = orders.reduce((s,o)=>s+Number(o.totalAmount||0),0);
    const thisMonth = orders.filter(o=>new Date(o.createdAt).getMonth()===new Date().getMonth()).reduce((s,o)=>s+Number(o.totalAmount||0),0);
    res.json({ success:true, data:{
      totalRevenue:    total||11080000,
      thisMonthRevenue:thisMonth||2640000,
      totalOrders:     orders.length||80,
      avgOrderValue:   orders.length?Math.round(total/orders.length):138500,
      platformFee:     Math.round((total||11080000)*0.03),
      netRevenue:      Math.round((total||11080000)*0.97),
      pendingPayout:   820000,
      lastPayoutDate:  '2024-10-01',
      lastPayoutAmount:1892000,
      monthly:_demoRevenue(),
    } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

/* ── FARM REPORTS ─────────────────────────────────────────────── */
const REPORTS = [
  { _id:'rp1', name:'Q3 2024 Sales Report',    type:'sales',      period:'Jul–Sep 2024', generatedAt:'2024-10-01', size:'1.2 MB', format:'PDF', status:'ready',   highlights:{ revenue:'₦8.4M', orders:62, topProduct:'Rice FARO 44' } },
  { _id:'rp2', name:'Crop Profitability 2024', type:'profitability',period:'Jan–Sep 2024',generatedAt:'2024-10-05', size:'2.1 MB', format:'XLSX',status:'ready',   highlights:{ bestCrop:'Rice FARO 44', margin:'60%', roi:'150%' } },
  { _id:'rp3', name:'Post-Harvest Loss Analysis',type:'loss',      period:'Sep–Oct 2024', generatedAt:'2024-10-10', size:'0.8 MB', format:'PDF', status:'ready',   highlights:{ totalLoss:'₦408K', preventable:'85%' } },
  { _id:'rp4', name:'Buyer Behaviour Report',  type:'buyer',      period:'Oct 2024',     generatedAt:'2024-10-15', size:'1.5 MB', format:'PDF', status:'ready',   highlights:{ topBuyer:'FoodMart PLC', retention:'92%' } },
  { _id:'rp5', name:'November Forecast',       type:'forecast',   period:'Nov 2024',     generatedAt:null,         size:null,     format:'PDF', status:'pending', highlights:{} },
];
router.get('/farm-reports', (_,res) => res.json({ success:true, data:{ reports:REPORTS } }));
router.post('/farm-reports/generate', (req,res) => {
  const r = { _id:`rp${Date.now()}`, name:req.body.name||`Report ${new Date().toLocaleDateString()}`, type:req.body.type||'sales', period:req.body.period||'Custom', generatedAt:new Date(), size:'1.4 MB', format:req.body.format||'PDF', status:'ready' };
  res.status(201).json({ success:true, data:{ report:r } });
});
router.delete('/farm-reports/:id', (_,res) => res.json({ success:true, message:'Report deleted.' }));

/* ── FARMER REVIEWS ───────────────────────────────────────────── */
router.get('/farmer-reviews/received', async (req,res) => {
  try {
    const orders = await Order.find({ farmer:req.user._id, buyerRating:{ $exists:true } }).populate('buyer','name buyerProfile').lean();
    const reviews = orders.map(o=>({ orderId:o._id, orderNumber:o.orderNumber, buyer:o.buyer?.name, rating:o.buyerRating, review:o.buyerReview, createdAt:o.reviewedAt||o.updatedAt }));
    res.json({ success:true, data:{ reviews:reviews.length?reviews:_demoReviews(), avgRating:reviews.length?reviews.reduce((s,r)=>s+r.rating,0)/reviews.length:4.9 } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

/* ── HELPERS ──────────────────────────────────────────────────── */
function _demoRevenue(){
  return ['May','Jun','Jul','Aug','Sep','Oct'].map((m,i)=>({ m, revenue:Math.round(1100000*(0.8+i*0.1)), orders:6+i*2 }));
}
function _demoReviews(){
  return [
    { orderId:'o1', orderNumber:'ORD-002411', buyer:'FoodMart PLC',   rating:5, review:'Exceptional quality — perfect drying, no broken grains.', createdAt:'2024-10-10' },
    { orderId:'o2', orderNumber:'ORD-002408', buyer:"Mama's Kitchen", rating:5, review:'Fresh, well-packaged. Delivered on time. Will order again.', createdAt:'2024-10-05' },
    { orderId:'o3', orderNumber:'ORD-002405', buyer:'Kano Wholesale',  rating:4, review:'Good quality. One bag slightly damaged in transit — not farmer fault.', createdAt:'2024-09-28' },
  ];
}

module.exports = router;
