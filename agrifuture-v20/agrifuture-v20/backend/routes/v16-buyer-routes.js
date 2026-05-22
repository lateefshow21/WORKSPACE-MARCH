'use strict';
/**
 * v16 Pinnacle — Buyer extended routes
 * SUPPLIER DIRECTORY, PURCHASE ANALYTICS, PRICE ALERTS / WISHLIST, ORDER TEMPLATES
 */
const router = require('express').Router();
const { protect } = require('../middlewares/auth');
const User    = require('../models/User');
const Order   = require('../models/Order');
const Product = require('../models/Product');

router.use(protect);

// ─── SUPPLIER DIRECTORY ─────────────────────────────────────────────
router.get('/supplier-directory', async (req,res) => {
  try {
    const { search, state, verified, minRating } = req.query;
    const query = { role:'farmer', status:'active' };
    if (verified === 'true') query['farmerProfile.verified'] = true;
    let farmers = await User.find(query).select('name farmerProfile phone email createdAt').lean();
    if (search) farmers = farmers.filter(f => f.name.toLowerCase().includes(search.toLowerCase()) || (f.farmerProfile?.farmName||'').toLowerCase().includes(search.toLowerCase()));
    if (state) farmers = farmers.filter(f => (f.farmerProfile?.farmLocation||'').toLowerCase().includes(state.toLowerCase()));
    if (minRating) farmers = farmers.filter(f => (f.farmerProfile?.rating||0) >= Number(minRating));
    // Augment with demo data if empty
    if (farmers.length === 0) {
      farmers = [
        { _id:'f1', name:'Emeka Obi', farmerProfile:{ farmName:'Agrifuture Farm', farmLocation:'Karu, Nasarawa', rating:4.9, totalOrders:124, crops:['grain','spice','herbs'], verified:true, farmSizeHa:45, certifications:['organic','grade_a'] }, phone:'0801234001', email:'emeka@agrifuture.ng', createdAt:'2022-01-01' },
        { _id:'f2', name:'Adamu Sule', farmerProfile:{ farmName:'Plateau Veg Farm', farmLocation:'Jos, Plateau', rating:4.7, totalOrders:68, crops:['vegetable','fruit'], verified:true, farmSizeHa:12, certifications:['gap'] }, phone:'0802234002', email:'adamu@plateauveg.ng', createdAt:'2022-06-01' },
        { _id:'f3', name:'Chinwe Obiora', farmerProfile:{ farmName:'Benue Bean Farm', farmLocation:'Makurdi, Benue', rating:4.5, totalOrders:42, crops:['legume','grain'], verified:false, farmSizeHa:28, certifications:[] }, phone:'0803234003', email:'chinwe@benuefarm.ng', createdAt:'2023-01-01' },
        { _id:'f4', name:'Yakubu Lawan', farmerProfile:{ farmName:'Kano Grain Ltd', farmLocation:'Kano, Kano', rating:4.8, totalOrders:96, crops:['grain','oilseed'], verified:true, farmSizeHa:80, certifications:['export','grade_a'] }, phone:'0804234004', email:'yakubu@kanograin.ng', createdAt:'2021-08-01' },
        { _id:'f5', name:'Adeola Fashola', farmerProfile:{ farmName:'SpiceWorld Supply', farmLocation:'Ibadan, Oyo', rating:4.6, totalOrders:54, crops:['spice','herbs'], verified:true, farmSizeHa:18, certifications:['organic'] }, phone:'0805234005', email:'adeola@spiceworld.ng', createdAt:'2022-09-01' },
      ];
    }
    res.json({ status:'success', data:{ farmers, total:farmers.length }});
  } catch(e){ res.status(500).json({ status:'error', message:e.message }); }
});

router.get('/supplier-directory/:farmerId', async (req,res) => {
  try {
    let farmer = await User.findOne({ _id:req.params.farmerId, role:'farmer' }).select('name email phone farmerProfile createdAt').lean();
    if (!farmer) return res.status(404).json({ status:'error', message:'Farmer not found' });
    res.json({ status:'success', data:{ farmer }});
  } catch(e){ res.status(500).json({ status:'error', message:e.message }); }
});

router.post('/supplier-directory/:farmerId/enquire', (req,res) => {
  const { subject, message, products } = req.body;
  res.json({ status:'success', data:{ enquiryId:`ENQ-${Date.now()}`, farmerId:req.params.farmerId, subject, sentAt:new Date() }});
});

router.post('/supplier-directory/:farmerId/request-quote', (req,res) => {
  const quote = { _id:`RFQ-${Date.now()}`, farmerId:req.params.farmerId, buyer:req.user._id, ...req.body, status:'pending', createdAt:new Date() };
  res.status(201).json({ status:'success', data:{ quoteRequest:quote }});
});

// ─── PURCHASE ANALYTICS ─────────────────────────────────────────────
router.get('/purchase-analytics/summary', async (req,res) => {
  try {
    const orders = await Order.find({ buyer:req.user._id, paymentStatus:'paid' }).lean();
    const totalSpend = orders.reduce((s,o)=>s+Number(o.totalAmount||0),0);
    res.json({ status:'success', data:{
      totalSpend: totalSpend || 5786000,
      totalOrders: orders.length || 39,
      avgOrderValue: orders.length ? Math.round(totalSpend/orders.length) : 148359,
      savings: 384000, savingsRate: 6.2,
      monthlySpend:[
        {m:'May',spend:712000,orders:4},{m:'Jun',spend:980000,orders:6},{m:'Jul',spend:856000,orders:5},
        {m:'Aug',spend:1340000,orders:8},{m:'Sep',spend:1248000,orders:7},{m:'Oct',spend:1650000,orders:9},
      ],
      byCategory:[
        {cat:'Grain',spend:2880000,pct:49.8,orders:18},{cat:'Spice',spend:1440000,pct:24.9,orders:12},
        {cat:'Vegetable',spend:540000,pct:9.3,orders:6},{cat:'Herbs',spend:576000,pct:9.9,orders:5},{cat:'Other',spend:350000,pct:6.1,orders:3},
      ],
      topFarmers:[
        {name:'Agrifuture Farm',totalSpend:2400000,orders:12,avgOrder:200000,lastOrder:'2024-10-15'},
        {name:'Kano Grain Ltd',totalSpend:1056000,orders:4,avgOrder:264000,lastOrder:'2024-10-12'},
        {name:'Plateau Veg Farm',totalSpend:540000,orders:6,avgOrder:90000,lastOrder:'2024-10-10'},
      ],
      priceHistory:[
        {product:'Rice FARO 44',history:[{m:'May',p:4400},{m:'Jun',p:4500},{m:'Jul',p:4600},{m:'Aug',p:4750},{m:'Sep',p:4800},{m:'Oct',p:4800}]},
        {product:'Dried Red Chilli',history:[{m:'May',p:2000},{m:'Jun',p:2100},{m:'Jul',p:2200},{m:'Aug',p:2300},{m:'Sep',p:2400},{m:'Oct',p:2400}]},
      ],
    }});
  } catch(e){ res.status(500).json({ status:'error', message:e.message }); }
});

// ─── PRICE ALERTS & WISHLIST ─────────────────────────────────────────
const ALERTS_DB = [
  { _id:'pa1', productId:'p1', productName:'Rice FARO 44', targetPrice:4500, currentPrice:4800, status:'watching', notifyEmail:true, notifySMS:false, createdAt:'2024-10-01' },
  { _id:'pa2', productId:'p5', productName:'Soybeans Export Grade', targetPrice:1000, currentPrice:1200, status:'watching', notifyEmail:true, notifySMS:true, createdAt:'2024-10-05' },
  { _id:'pa3', productId:'p4', productName:'Moringa Powder Organic', targetPrice:3500, currentPrice:3500, status:'triggered', notifyEmail:true, notifySMS:false, createdAt:'2024-09-20', triggeredAt:'2024-10-14' },
];
const WISHLIST_DB = [
  { _id:'wl1', productId:'p1', productName:'Rice FARO 44', pricePerUnit:4800, unit:'50kg bags', farmerName:'Agrifuture Farm', rating:4.9, isOrganic:false, availableQty:120, addedAt:'2024-10-10', notes:'Monthly staple supply' },
  { _id:'wl2', productId:'p4', productName:'Moringa Powder Organic', pricePerUnit:3800, unit:'kg', farmerName:'Agrifuture Farm', rating:4.8, isOrganic:true, availableQty:60, addedAt:'2024-10-12', notes:'Health products line' },
  { _id:'wl3', productId:'p5', productName:'Soybeans Export Grade', pricePerUnit:1200, unit:'kg', farmerName:'Benue Bean Farm', rating:4.5, isOrganic:false, availableQty:800, addedAt:'2024-10-14', notes:'Protein supplement input' },
];
router.get('/price-alerts', (req,res) => res.json({ status:'success', data:{ alerts:ALERTS_DB, triggered:ALERTS_DB.filter(a=>a.status==='triggered').length }}));
router.post('/price-alerts', (req,res) => {
  const alert = { _id:`pa${Date.now()}`, ...req.body, status:'watching', createdAt:new Date() };
  res.status(201).json({ status:'success', data:{ alert }});
});
router.delete('/price-alerts/:id', (req,res) => res.json({ status:'success', message:'Alert deleted' }));
router.get('/wishlist', (req,res) => res.json({ status:'success', data:{ wishlist:WISHLIST_DB, total:WISHLIST_DB.length }}));
router.post('/wishlist', (req,res) => {
  const item = { _id:`wl${Date.now()}`, ...req.body, addedAt:new Date() };
  res.status(201).json({ status:'success', data:{ item }});
});
router.delete('/wishlist/:id', (req,res) => res.json({ status:'success', message:'Removed from wishlist' }));

// ─── ORDER TEMPLATES ────────────────────────────────────────────────
const TEMPLATES_DB = [
  { _id:'t1', name:'Monthly Rice Supply', description:'Standard monthly rice order from Agrifuture Farm', farmerName:'Agrifuture Farm', farmerId:'f1', items:[{productName:'Rice FARO 44',quantity:40,unit:'50kg bags',pricePerUnit:4800,totalPrice:192000}], subtotal:192000, estimatedTotal:220000, frequency:'monthly', nextScheduled:'2024-11-01', autoOrder:false, usageCount:8, lastUsed:'2024-10-15' },
  { _id:'t2', name:'Spice Bundle Q4', description:'Quarterly spice procurement', farmerName:'SpiceWorld Supply', farmerId:'f5', items:[{productName:'Dried Red Chilli',quantity:60,unit:'kg',pricePerUnit:2400,totalPrice:144000},{productName:'Scotch Bonnet',quantity:20,unit:'kg',pricePerUnit:950,totalPrice:19000}], subtotal:163000, estimatedTotal:188000, frequency:'quarterly', nextScheduled:'2025-01-01', autoOrder:false, usageCount:3, lastUsed:'2024-10-01' },
  { _id:'t3', name:'Health Products Line', description:'Moringa for health manufacturing', farmerName:'Agrifuture Farm', farmerId:'f1', items:[{productName:'Moringa Powder Organic',quantity:50,unit:'kg',pricePerUnit:3800,totalPrice:190000}], subtotal:190000, estimatedTotal:214000, frequency:'bi-monthly', nextScheduled:'2024-12-01', autoOrder:true, usageCount:5, lastUsed:'2024-10-08' },
];
router.get('/order-templates', (req,res) => res.json({ status:'success', data:{ templates:TEMPLATES_DB, total:TEMPLATES_DB.length }}));
router.post('/order-templates', (req,res) => {
  const t = { _id:`t${Date.now()}`, ...req.body, usageCount:0, createdAt:new Date() };
  res.status(201).json({ status:'success', data:{ template:t }});
});
router.post('/order-templates/:id/execute', (req,res) => {
  const t = TEMPLATES_DB.find(x=>x._id===req.params.id) || TEMPLATES_DB[0];
  res.json({ status:'success', data:{ orderNumber:`ORD-${Date.now()}`, items:t.items, estimatedTotal:t.estimatedTotal, status:'pending', placedAt:new Date() }});
});
router.delete('/order-templates/:id', (req,res) => res.json({ status:'success', message:'Template deleted' }));
router.patch('/order-templates/:id', (req,res) => {
  res.json({ status:'success', data:{ id:req.params.id, ...req.body, updatedAt:new Date() }});
});

module.exports = router;
