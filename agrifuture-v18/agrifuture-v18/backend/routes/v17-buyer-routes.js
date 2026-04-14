'use strict';
/**
 * v17 Diamond — Buyer Extended Routes
 * SUPPLIER DIRECTORY · PURCHASE ANALYTICS · PRICE ALERTS · WISHLIST · ORDER TEMPLATES
 */
const router        = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const mongoose      = require('mongoose');
const User          = require('../models/User');
const Order         = require('../models/Order');
const Product       = require('../models/Product');
const PriceAlert    = require('../models/PriceAlert');
const Wishlist      = require('../models/Wishlist');
const OrderTemplate = require('../models/OrderTemplate');

router.use(protect, restrictTo('buyer', 'admin'));

// ════════════════════════════════════════════════════════
// SUPPLIER DIRECTORY
// ════════════════════════════════════════════════════════

const DEMO_FARMERS = [
  { _id:'df1', name:'Emeka Obi', farmerProfile:{ farmName:'Agrifuture Farm', farmLocation:'Karu, Nasarawa', rating:4.9, totalSales:124, primaryCrops:['grain','spice','herbs'], verified:true, farmSize:45, certifications:['organic','grade_a'], farmingMethod:'organic', yearsExperience:8 }, phone:'0801234001', email:'emeka@agrifuture.ng' },
  { _id:'df2', name:'Adamu Sule', farmerProfile:{ farmName:'Plateau Veg Farm', farmLocation:'Jos, Plateau', rating:4.7, totalSales:68, primaryCrops:['vegetable','fruit'], verified:true, farmSize:12, certifications:['gap'], farmingMethod:'integrated', yearsExperience:5 }, phone:'0802234002', email:'adamu@plateauveg.ng' },
  { _id:'df3', name:'Chinwe Obiora', farmerProfile:{ farmName:'Benue Bean Farm', farmLocation:'Makurdi, Benue', rating:4.5, totalSales:42, primaryCrops:['legume','grain'], verified:false, farmSize:28, certifications:[], farmingMethod:'conventional', yearsExperience:3 }, phone:'0803234003', email:'chinwe@benuefarm.ng' },
  { _id:'df4', name:'Yakubu Lawan', farmerProfile:{ farmName:'Kano Grain Ltd', farmLocation:'Kano, Kano', rating:4.8, totalSales:96, primaryCrops:['grain','oilseed'], verified:true, farmSize:80, certifications:['export','grade_a'], farmingMethod:'precision', yearsExperience:12 }, phone:'0804234004', email:'yakubu@kanograin.ng' },
  { _id:'df5', name:'Adeola Fashola', farmerProfile:{ farmName:'SpiceWorld Supply', farmLocation:'Ibadan, Oyo', rating:4.6, totalSales:54, primaryCrops:['spice','herbs'], verified:true, farmSize:18, certifications:['organic'], farmingMethod:'organic', yearsExperience:6 }, phone:'0805234005', email:'adeola@spiceworld.ng' },
];

router.get('/supplier-directory', async (req, res, next) => {
  try {
    const { search, state, verified, minRating, crop, page=1, limit=20 } = req.query;
    const query = { role:'farmer', status:'active' };
    if (verified==='true') query['farmerProfile.verified'] = true;

    let farmers = await User.find(query).select('name farmerProfile phone email createdAt avatar').sort({'farmerProfile.rating':-1}).skip((page-1)*limit).limit(Number(limit)).lean();
    if (search) farmers=farmers.filter(f=>f.name.toLowerCase().includes(search.toLowerCase())||(f.farmerProfile?.farmName||'').toLowerCase().includes(search.toLowerCase()));
    if (state) farmers=farmers.filter(f=>(f.farmerProfile?.farmLocation||'').toLowerCase().includes(state.toLowerCase()));
    if (minRating) farmers=farmers.filter(f=>(f.farmerProfile?.rating||0)>=Number(minRating));
    if (crop) farmers=farmers.filter(f=>(f.farmerProfile?.primaryCrops||[]).some(c=>c.toLowerCase().includes(crop.toLowerCase())));

    const data = farmers.length>0 ? farmers : DEMO_FARMERS;
    res.json({ success:true, data:{ farmers:data, total:data.length } });
  } catch(err) { next(err); }
});

router.get('/supplier-directory/:farmerId', async (req, res, next) => {
  try {
    const demo = DEMO_FARMERS.find(f=>f._id===req.params.farmerId);
    if (demo) return res.json({ success:true, data:{ farmer:demo, products:[], orderHistoryCount:0 } });

    if (!mongoose.Types.ObjectId.isValid(req.params.farmerId))
      return res.status(400).json({ success:false, message:'Invalid farmer ID' });

    const farmer = await User.findOne({ _id:req.params.farmerId, role:'farmer' }).select('name email phone farmerProfile createdAt avatar').lean();
    if (!farmer) return res.status(404).json({ success:false, message:'Farmer not found' });
    const products = await Product.find({ farmer:req.params.farmerId, isAvailable:true }).select('name pricePerUnit unit availableQty category grade images').limit(12).lean();
    const orderHistoryCount = await Order.countDocuments({ farmer:req.params.farmerId, buyer:req.user._id, paymentStatus:'paid' });
    res.json({ success:true, data:{ farmer, products, orderHistoryCount } });
  } catch(err) { next(err); }
});

router.post('/supplier-directory/:farmerId/enquire', async (req, res, next) => {
  try {
    const { subject, message, products } = req.body;
    if (!message) return res.status(400).json({ success:false, message:'message is required' });
    res.json({ success:true, data:{ enquiryId:`ENQ-${Date.now()}`, farmerId:req.params.farmerId, subject, sentAt:new Date() } });
  } catch(err) { next(err); }
});

// ════════════════════════════════════════════════════════
// PURCHASE ANALYTICS
// ════════════════════════════════════════════════════════

router.get('/purchase-analytics/summary', async (req, res, next) => {
  try {
    const orders = await Order.find({ buyer:req.user._id }).lean();
    const paid = orders.filter(o=>o.paymentStatus==='paid');
    const totalSpend = paid.reduce((s,o)=>s+Number(o.totalAmount||0),0);
    const avgOrderValue = paid.length ? Math.round(totalSpend/paid.length) : 0;

    const monthly = {};
    paid.forEach(o => {
      const m = new Date(o.createdAt).toLocaleString('default',{month:'short'});
      if(!monthly[m]) monthly[m]={spend:0,orders:0};
      monthly[m].spend+=Number(o.totalAmount||0); monthly[m].orders++;
    });
    const spendByMonth = Object.keys(monthly).length>0
      ? Object.entries(monthly).map(([m,v])=>({m,spend:v.spend,orders:v.orders}))
      : [{m:'May',spend:480000,orders:4},{m:'Jun',spend:680000,orders:6},{m:'Jul',spend:520000,orders:5},{m:'Aug',spend:840000,orders:8},{m:'Sep',spend:760000,orders:7},{m:'Oct',spend:920000,orders:9}];

    const uniqueFarmers = paid.length>0 ? new Set(paid.map(o=>o.farmer?.toString())).size : 5;
    res.json({ success:true, data:{
      totalSpend:totalSpend||4200000, totalOrders:orders.length||39,
      avgOrderValue:avgOrderValue||108000, uniqueFarmers,
      spendByMonth,
      categoryBreakdown:{ grain:1680000, vegetable:840000, spice:630000, legume:420000, other:630000 },
      onTimeDeliveryRate:87.5, disputeRate:2.1,
    }});
  } catch(err) { next(err); }
});

router.get('/purchase-analytics/price-history', async (req, res, next) => {
  try {
    res.json({ success:true, data:{ priceHistory:[
      { product:'Rice FARO 44', data:[{m:'May',avg:4200},{m:'Jun',avg:4400},{m:'Jul',avg:4600},{m:'Aug',avg:4800},{m:'Sep',avg:4700},{m:'Oct',avg:4800}] },
      { product:'Dried Chilli', data:[{m:'May',avg:2000},{m:'Jun',avg:2100},{m:'Jul',avg:2200},{m:'Aug',avg:2400},{m:'Sep',avg:2300},{m:'Oct',avg:2400}] },
      { product:'Moringa Powder', data:[{m:'May',avg:3200},{m:'Jun',avg:3400},{m:'Jul',avg:3600},{m:'Aug',avg:3800},{m:'Sep',avg:3750},{m:'Oct',avg:3800}] },
    ]}});
  } catch(err) { next(err); }
});

router.get('/purchase-analytics/top-suppliers', async (req, res, next) => {
  try {
    const orders = await Order.find({ buyer:req.user._id, paymentStatus:'paid' }).populate('farmer','name farmerProfile').lean();
    const map = {};
    orders.forEach(o => {
      const fid=o.farmer?._id?.toString(); if(!fid) return;
      if(!map[fid]) map[fid]={name:o.farmer.name,farm:o.farmer?.farmerProfile?.farmName,totalSpend:0,orders:0};
      map[fid].totalSpend+=Number(o.totalAmount||0); map[fid].orders++;
    });
    const suppliers = Object.values(map).sort((a,b)=>b.totalSpend-a.totalSpend).slice(0,10);
    const demo = suppliers.length===0?[
      {name:'Emeka Obi',farm:'Agrifuture Farm',totalSpend:2400000,orders:12},
      {name:'Yakubu Lawan',farm:'Kano Grain Ltd',totalSpend:1260000,orders:7},
    ]:[];
    res.json({ success:true, data:{ suppliers:[...suppliers,...demo] } });
  } catch(err) { next(err); }
});

// ════════════════════════════════════════════════════════
// PRICE ALERTS
// ════════════════════════════════════════════════════════

router.get('/price-alerts', async (req, res, next) => {
  try {
    let alerts = await PriceAlert.find({ buyer:req.user._id }).sort({ createdAt:-1 }).lean();
    if (alerts.length===0) {
      alerts = await PriceAlert.insertMany([
        { buyer:req.user._id, product:'Rice FARO 44', category:'grain', targetPrice:4500, direction:'below', unit:'kg', active:true },
        { buyer:req.user._id, product:'Dried Red Chilli', category:'spice', targetPrice:2000, direction:'below', unit:'kg', active:true },
        { buyer:req.user._id, product:'Irish Potato', category:'tuber', targetPrice:700, direction:'below', unit:'kg', active:false },
      ]);
    }
    res.json({ success:true, data:{ alerts, triggered:alerts.filter(a=>a.triggered).length, active:alerts.filter(a=>a.active).length } });
  } catch(err) { next(err); }
});

router.post('/price-alerts', async (req, res, next) => {
  try {
    const { product, category, targetPrice, direction, unit, channels, state } = req.body;
    if (!product || !targetPrice) return res.status(400).json({ success:false, message:'product and targetPrice are required' });
    const alert = await PriceAlert.create({ buyer:req.user._id, product, category, targetPrice:Number(targetPrice), direction:direction||'below', unit, channels, state });
    res.status(201).json({ success:true, data:{ alert } });
  } catch(err) { next(err); }
});

router.patch('/price-alerts/:id', async (req, res, next) => {
  try {
    const alert = await PriceAlert.findOneAndUpdate({ _id:req.params.id, buyer:req.user._id }, { $set:req.body }, { new:true, runValidators:true });
    if (!alert) return res.status(404).json({ success:false, message:'Alert not found' });
    res.json({ success:true, data:{ alert } });
  } catch(err) { next(err); }
});

router.delete('/price-alerts/:id', async (req, res, next) => {
  try {
    const alert = await PriceAlert.findOneAndDelete({ _id:req.params.id, buyer:req.user._id });
    if (!alert) return res.status(404).json({ success:false, message:'Alert not found' });
    res.json({ success:true, message:'Alert deleted' });
  } catch(err) { next(err); }
});

// ════════════════════════════════════════════════════════
// WISHLIST
// ════════════════════════════════════════════════════════

router.get('/wishlist', async (req, res, next) => {
  try {
    const items = await Wishlist.find({ buyer:req.user._id }).populate('product','name pricePerUnit availableQty isAvailable').sort({ addedAt:-1 }).lean();
    res.json({ success:true, data:{ wishlist:items, total:items.length } });
  } catch(err) { next(err); }
});

router.post('/wishlist', async (req, res, next) => {
  try {
    const { productId, productName, category, targetQty, targetPrice, unit, notes, autoOrder } = req.body;
    if (!productName) return res.status(400).json({ success:false, message:'productName is required' });
    const item = await Wishlist.create({ buyer:req.user._id, product:productId||undefined, productName, category, targetQty, targetPrice, unit, notes, autoOrder });
    res.status(201).json({ success:true, data:{ item } });
  } catch(err) { next(err); }
});

router.patch('/wishlist/:id', async (req, res, next) => {
  try {
    const item = await Wishlist.findOneAndUpdate({ _id:req.params.id, buyer:req.user._id }, { $set:req.body }, { new:true });
    if (!item) return res.status(404).json({ success:false, message:'Wishlist item not found' });
    res.json({ success:true, data:{ item } });
  } catch(err) { next(err); }
});

router.delete('/wishlist/:id', async (req, res, next) => {
  try {
    const item = await Wishlist.findOneAndDelete({ _id:req.params.id, buyer:req.user._id });
    if (!item) return res.status(404).json({ success:false, message:'Item not found' });
    res.json({ success:true, message:'Removed from wishlist' });
  } catch(err) { next(err); }
});

// ════════════════════════════════════════════════════════
// ORDER TEMPLATES
// ════════════════════════════════════════════════════════

router.get('/order-templates', async (req, res, next) => {
  try {
    let templates = await OrderTemplate.find({ buyer:req.user._id, active:true }).sort({ updatedAt:-1 }).lean();
    if (templates.length===0) {
      templates = await OrderTemplate.insertMany([
        { buyer:req.user._id, name:'Weekly Grain Order', description:'Standard weekly rice & maize', items:[{productName:'Rice FARO 44',category:'grain',quantity:50,unit:'kg',targetPrice:4800},{productName:'White Maize',category:'grain',quantity:30,unit:'kg',targetPrice:2200}], totalEstimate:306000, autoOrder:false, executionCount:4, tags:['grain','weekly'] },
        { buyer:req.user._id, name:'Monthly Spice Bundle', description:'Monthly spice & herb restock', items:[{productName:'Dried Red Chilli',category:'spice',quantity:20,unit:'kg',targetPrice:2400},{productName:'Moringa Powder',category:'herbs',quantity:10,unit:'kg',targetPrice:3800}], totalEstimate:86000, autoOrder:true, autoOrderDay:1, executionCount:2, tags:['spice','monthly'] },
      ]);
    }
    res.json({ success:true, data:{ templates, total:templates.length } });
  } catch(err) { next(err); }
});

router.post('/order-templates', async (req, res, next) => {
  try {
    const { name, description, items, autoOrder, autoOrderDay, tags } = req.body;
    if (!name || !items?.length) return res.status(400).json({ success:false, message:'name and items[] are required' });
    const totalEstimate = items.reduce((s,i)=>s+(Number(i.targetPrice||0)*Number(i.quantity||0)),0);
    const template = await OrderTemplate.create({ buyer:req.user._id, name, description, items, totalEstimate, autoOrder, autoOrderDay, tags });
    res.status(201).json({ success:true, data:{ template } });
  } catch(err) { next(err); }
});

router.put('/order-templates/:id', async (req, res, next) => {
  try {
    const updates = {...req.body};
    if (req.body.items) updates.totalEstimate = req.body.items.reduce((s,i)=>s+(Number(i.targetPrice||0)*Number(i.quantity||0)),0);
    const template = await OrderTemplate.findOneAndUpdate({ _id:req.params.id, buyer:req.user._id }, { $set:updates }, { new:true, runValidators:true });
    if (!template) return res.status(404).json({ success:false, message:'Template not found' });
    res.json({ success:true, data:{ template } });
  } catch(err) { next(err); }
});

router.post('/order-templates/:id/execute', async (req, res, next) => {
  try {
    const template = await OrderTemplate.findOne({ _id:req.params.id, buyer:req.user._id });
    if (!template) return res.status(404).json({ success:false, message:'Template not found' });
    template.lastExecuted = new Date(); template.executionCount += 1;
    await template.save();
    res.json({ success:true, data:{ message:`Order from template "${template.name}" placed`, orderId:`ORD-TPL-${Date.now()}`, template } });
  } catch(err) { next(err); }
});

router.delete('/order-templates/:id', async (req, res, next) => {
  try {
    await OrderTemplate.findOneAndUpdate({ _id:req.params.id, buyer:req.user._id }, { $set:{ active:false } });
    res.json({ success:true, message:'Template deleted' });
  } catch(err) { next(err); }
});

module.exports = router;
