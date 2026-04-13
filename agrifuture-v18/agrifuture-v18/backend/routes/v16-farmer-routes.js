'use strict';
/**
 * v16 Pinnacle — Farmer extended routes
 * POST-HARVEST STORAGE, BULK PRICING OFFERS, QUALITY CERTS, FARM ANALYTICS
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const Product = require('../models/Product');
const Order   = require('../models/Order');

router.use(protect);

// ─── POST-HARVEST STORAGE ───────────────────────────────────────────
const STORAGE_DB = [
  { _id:'st1', name:'Main Barn', type:'warehouse', capacityKg:5000, usedKg:3200, tempC:'ambient', humidity:65, location:'Karu Farm, Nasarawa',
    contents:[{crop:'Rice FARO 44',qty:2000,harvestDate:'2024-09-01',shelfLife:'12 months',condition:'good'},{crop:'Dried Chilli',qty:1200,harvestDate:'2024-09-15',shelfLife:'18 months',condition:'good'}],
    alerts:[], lastInspection:'2024-10-01', createdAt:new Date() },
  { _id:'st2', name:'Cold Room A', type:'cold_room', capacityKg:1000, usedKg:620, tempC:8, humidity:80, location:'Karu Farm, Nasarawa',
    contents:[{crop:'Irish Potato',qty:400,harvestDate:'2024-09-25',shelfLife:'3 months',condition:'good'},{crop:'Fresh Pepper',qty:220,harvestDate:'2024-10-05',shelfLife:'2 weeks',condition:'good'}],
    alerts:[{type:'humidity',message:'Humidity at 80% — consider ventilation.',severity:'warning'}], lastInspection:'2024-10-14', createdAt:new Date() },
  { _id:'st3', name:'Drying Yard', type:'drying', capacityKg:2000, usedKg:800, tempC:'ambient', humidity:55, location:'Field 2',
    contents:[{crop:'Moringa (drying)',qty:800,harvestDate:'2024-10-10',shelfLife:'24 months post-dry',condition:'processing'}],
    alerts:[], lastInspection:'2024-10-15', createdAt:new Date() },
];
router.get('/post-harvest/storage', (req,res) => {
  const sum = { totalCapacity:7000, totalUsed:4620, utilizationPct:66, alertCount:1, estimatedValue:4840000 };
  res.json({ status:'success', data:{ storage:STORAGE_DB, summary:sum }});
});
router.post('/post-harvest/storage', (req,res) => {
  const s = { _id:`st${Date.now()}`, ...req.body, usedKg:0, contents:[], alerts:[], lastInspection:new Date(), createdAt:new Date() };
  res.status(201).json({ status:'success', data:{ storage:s }});
});
router.patch('/post-harvest/storage/:id/log', (req,res) => {
  const { action, crop, qty, notes } = req.body;
  res.json({ status:'success', data:{ id:req.params.id, action, crop, qty, notes, loggedAt:new Date() }});
});
router.get('/post-harvest/losses', (req,res) => {
  const losses = [
    {month:'Sep',crop:'Rice FARO 44',lossQty:45,lossValue:216000,cause:'Moisture damage',preventable:true},
    {month:'Oct',crop:'Fresh Tomato',lossQty:120,lossValue:84000,cause:'Market delay',preventable:true},
    {month:'Aug',crop:'Irish Potato',lossQty:80,lossValue:60000,cause:'Pest infestation',preventable:false},
  ];
  res.json({ status:'success', data:{ losses, totalLossValue:360000, avgMonthlyLoss:120000 }});
});

// ─── BULK PRICING & OFFERS ──────────────────────────────────────────
const OFFERS = [
  { _id:'o1', buyer:{name:'FoodMart PLC',email:'buy@foodmart.ng'}, product:'Rice FARO 44', productId:'p1', requestedQty:200, offerPricePerUnit:4500, listPrice:4800, discount:6.25, status:'pending', message:'Monthly buyer — can we get volume discount?', createdAt:'2024-10-14T09:00Z' },
  { _id:'o2', buyer:{name:'Kano Wholesale'}, product:'Dried Red Chilli', productId:'p2', requestedQty:500, offerPricePerUnit:2200, listPrice:2400, discount:8.33, status:'accepted', message:'Weekly 500kg, long-term contract.', createdAt:'2024-10-12T11:00Z' },
  { _id:'o3', buyer:{name:'SpiceWorld Export'}, product:'Dried Red Chilli', productId:'p2', requestedQty:1000, offerPricePerUnit:2100, listPrice:2400, discount:12.5, status:'countered', counterPrice:2250, message:'Export order — 1 tonne.', createdAt:'2024-10-15T08:00Z' },
];
router.get('/bulk-pricing/offers', (req,res) => {
  res.json({ status:'success', data:{ offers:OFFERS, pending:OFFERS.filter(o=>o.status==='pending').length }});
});
router.post('/bulk-pricing/offers/:id/respond', (req,res) => {
  const { action, counterPrice, message } = req.body;
  const finalStatus = action==='accept'?'accepted':action==='counter'?'countered':'rejected';
  res.json({ status:'success', data:{ id:req.params.id, status:finalStatus, counterPrice, message, respondedAt:new Date() }});
});
router.get('/bulk-pricing/tiers', async (req,res) => {
  try {
    const products = await Product.find({ farmer:req.user._id, status:'approved' }).select('name pricePerUnit unit bulkPricing negotiable availableQty').lean();
    res.json({ status:'success', data:{ products }});
  } catch(e){ res.status(500).json({ status:'error', message:e.message }); }
});
router.patch('/bulk-pricing/tiers/:productId', async (req,res) => {
  try {
    const { tiers, negotiable } = req.body;
    const product = await Product.findOneAndUpdate(
      { _id:req.params.productId, farmer:req.user._id },
      { bulkPricing:tiers, negotiable },
      { new:true }
    );
    if (!product) return res.status(404).json({ status:'error', message:'Product not found' });
    res.json({ status:'success', data:{ product }});
  } catch(e){ res.status(500).json({ status:'error', message:e.message }); }
});

// ─── QUALITY CERTIFICATIONS ─────────────────────────────────────────
const CERTS = [
  { _id:'qc1', certNumber:'NASC-2024-ORG-001', type:'organic', issuer:'NASC', status:'active', issuedDate:'2024-01-15', expiryDate:'2025-01-14', product:'All Crops', scope:'Full Farm', inspectionDate:'2024-01-10', nextInspection:'2025-01-10' },
  { _id:'qc2', certNumber:'NQIS-2024-GRD-44', type:'grade_a', issuer:'NQIS', status:'active', issuedDate:'2024-06-01', expiryDate:'2025-05-31', product:'Rice FARO 44', scope:'Specific Crop', inspectionDate:'2024-05-28', nextInspection:'2025-05-28' },
  { _id:'qc3', certNumber:'SON-2024-PROC-12', type:'processing', issuer:'SON', status:'pending_renewal', issuedDate:'2023-09-01', expiryDate:'2024-08-31', product:'Moringa Powder', scope:'Processing Facility', inspectionDate:'2023-08-25', nextInspection:'2024-08-25' },
  { _id:'qc4', certNumber:'FIIRO-EXP-2024-07', type:'export', issuer:'FIIRO', status:'active', issuedDate:'2024-07-01', expiryDate:'2025-06-30', product:'Dried Red Chilli', scope:'Export Grade', inspectionDate:'2024-06-28', nextInspection:'2025-06-28' },
];
router.get('/quality-certs', (req,res) => {
  const certs = CERTS.map(c=>({...c, daysToExpiry:Math.round((new Date(c.expiryDate)-new Date())/86400000)}));
  res.json({ status:'success', data:{ certifications:certs, stats:{ active:certs.filter(c=>c.status==='active').length, expiringSoon:certs.filter(c=>c.daysToExpiry>0&&c.daysToExpiry<90).length, pendingRenewal:certs.filter(c=>c.status==='pending_renewal').length }}});
});
router.post('/quality-certs', (req,res) => {
  const cert = { _id:`qc${Date.now()}`, ...req.body, status:'pending', daysToExpiry:req.body.expiryDate?Math.round((new Date(req.body.expiryDate)-new Date())/86400000):0 };
  res.status(201).json({ status:'success', data:{ certification:cert }});
});
router.patch('/quality-certs/:id/renew', (req,res) => {
  res.json({ status:'success', data:{ id:req.params.id, status:'pending_renewal', renewalRequestedAt:new Date() }});
});

// ─── FARM PERFORMANCE ANALYTICS ─────────────────────────────────────
router.get('/farm-analytics/performance', async (req,res) => {
  try {
    const orders = await Order.find({ farmer:req.user._id, paymentStatus:'paid' }).lean();
    const totalRevenue = orders.reduce((s,o)=>s+Number(o.totalAmount||0),0);
    res.json({ status:'success', data:{
      revenueByMonth:[
        {m:'May',revenue:1248000,orders:8,margin:42},{m:'Jun',revenue:1680000,orders:11,margin:44},
        {m:'Jul',revenue:1456000,orders:9,margin:41},{m:'Aug',revenue:2184000,orders:14,margin:45},
        {m:'Sep',revenue:1920000,orders:12,margin:43},{m:'Oct',revenue:2592000,orders:16,margin:47},
      ],
      topProducts:[
        {name:'Rice FARO 44',revenue:3840000,units:800,orders:24,margin:38},
        {name:'Dried Red Chilli',revenue:2880000,units:1200,orders:18,margin:52},
        {name:'Moringa Powder',revenue:570000,units:150,orders:6,margin:61},
      ],
      buyerStats:{ total:8, active:6, returning:5, newThisMonth:2 },
      kpis:{ fulfillmentRate:94.2, onTimeDelivery:87.4, disputeRate:1.4, avgRating:4.9, avgOrderValue:162000 },
      totalRevenue, totalOrders:orders.length || 80,
    }});
  } catch(e){ res.status(500).json({ status:'error', message:e.message }); }
});
router.get('/farm-analytics/crop-profitability', (req,res) => {
  res.json({ status:'success', data:{ crops:[
    {crop:'Rice FARO 44',costPerKg:2800,sellPerKg:4800,margin:41.7,volumeKg:800,profit:1600000,roi:71.4},
    {crop:'Dried Red Chilli',costPerKg:1100,sellPerKg:2400,margin:54.2,volumeKg:1200,profit:1560000,roi:118},
    {crop:'Moringa Powder',costPerKg:1450,sellPerKg:3800,margin:61.8,volumeKg:150,profit:352500,roi:162},
    {crop:'Irish Potato',costPerKg:480,sellPerKg:750,margin:36,volumeKg:600,profit:162000,roi:56},
  ]}});
});
router.get('/farm-analytics/buyer-insights', async (req,res) => {
  res.json({ status:'success', data:{ buyers:[
    {name:'FoodMart PLC',totalSpend:2400000,orders:12,lastOrder:'2024-10-15',avgOrderValue:200000,repeatPurchases:8,status:'vip'},
    {name:"Mama's Kitchen",totalSpend:540000,orders:6,lastOrder:'2024-10-10',avgOrderValue:90000,repeatPurchases:4,status:'active'},
    {name:'Kano Wholesale Ltd',totalSpend:1056000,orders:4,lastOrder:'2024-10-12',avgOrderValue:264000,repeatPurchases:2,status:'active'},
    {name:'SpiceWorld Export',totalSpend:720000,orders:3,lastOrder:'2024-10-08',avgOrderValue:240000,repeatPurchases:1,status:'inactive'},
  ]}});
});

module.exports = router;
