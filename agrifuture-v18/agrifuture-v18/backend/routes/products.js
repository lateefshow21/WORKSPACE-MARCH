'use strict';
/**
 * products.js — v15 Apex
 * Marketplace: browse with smart filters, farmer CRUD, admin pipeline
 * New: bulk price negotiation, product bundles, wishlists, supply calendar
 */
const router  = require('express').Router();
const Product = require('../models/Product');
const Order   = require('../models/Order');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

/* ── GET /api/products/browse ── public marketplace ── */
router.get('/browse', async (req, res) => {
  try {
    const { category, state, grade, minPrice, maxPrice, search, sort='featured', organic, negotiable, limit=24, page=1 } = req.query;
    const query = { status:'approved', isAvailable:true, availableQty:{ $gt:0 } };
    if (category) query.category = category;
    if (state)    query['location.state'] = new RegExp(state,'i');
    if (grade)    query.grade = grade;
    if (organic === 'true') query.isOrganic = true;
    if (negotiable === 'true') query.negotiable = true;
    if (minPrice || maxPrice) { query.pricePerUnit = {}; if (minPrice) query.pricePerUnit.$gte=Number(minPrice); if (maxPrice) query.pricePerUnit.$lte=Number(maxPrice); }
    if (search) query.$or = [{ name:new RegExp(search,'i') },{ 'tags':{$in:[new RegExp(search,'i')]} },{ description:new RegExp(search,'i') }];
    const sortMap = { featured:{ searchBoost:-1, averageRating:-1 }, newest:{ createdAt:-1 }, price_asc:{ pricePerUnit:1 }, price_desc:{ pricePerUnit:-1 }, rating:{ averageRating:-1 }, popular:{ totalOrders:-1 } };
    const skip = (Number(page)-1)*Number(limit);
    const [products, total, categories] = await Promise.all([
      Product.find(query).populate('farmer','name farmerProfile').sort(sortMap[sort]||sortMap.featured).skip(skip).limit(Number(limit)).lean(),
      Product.countDocuments(query),
      Product.aggregate([{ $match:{status:'approved',isAvailable:true} },{ $group:{_id:'$category',count:{$sum:1},avgPrice:{$avg:'$pricePerUnit'}} },{ $sort:{count:-1} }]),
    ]);
    res.json({ success:true, data:{ products, total, page:Number(page), pages:Math.ceil(total/Number(limit)), categories } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/products/mine ── farmer's own products ── */
router.get('/mine', restrictTo('farmer','admin'), async (req, res) => {
  try {
    const farmerId = req.user.role==='admin' && req.query.farmerId ? req.query.farmerId : req.user._id;
    const products = await Product.find({ farmer:farmerId }).sort('-createdAt').lean();
    res.json({ success:true, data:{ products, total:products.length } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/products/stats ── farmer analytics ── */
router.get('/stats', restrictTo('farmer','admin'), async (req, res) => {
  try {
    const farmerId = req.user._id;
    const [products, orderStats] = await Promise.all([
      Product.find({ farmer:farmerId }).lean(),
      Order.aggregate([
        { $match:{ farmer:farmerId } },
        { $unwind:'$items' },
        { $group:{ _id:'$items.product', totalQty:{$sum:'$items.quantity'}, totalRevenue:{$sum:'$items.totalPrice'}, orderCount:{$sum:1} } },
      ]),
    ]);
    const total     = products.length;
    const approved  = products.filter(p=>p.status==='approved').length;
    const pending   = products.filter(p=>p.status==='pending_approval').length;
    const lowStock  = products.filter(p=>p.availableQty<20&&p.status==='approved').length;
    const totalViews= products.reduce((s,p)=>s+(p.views||0),0);
    const topProducts = orderStats.sort((a,b)=>b.totalRevenue-a.totalRevenue).slice(0,5);
    res.json({ success:true, data:{ total, approved, pending, lowStock, totalViews, topProducts } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/products/admin/pending ── admin approval queue ── */
router.get('/admin/pending', restrictTo('admin'), async (req, res) => {
  try {
    const products = await Product.find({ status:'pending_approval' }).populate('farmer','name email farmerProfile').sort('-createdAt').lean();
    res.json({ success:true, data:{ products, total:products.length } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── POST /api/products ── farmer creates ── */
router.post('/', restrictTo('farmer','admin'), async (req, res) => {
  try {
    const product = await Product.create({ ...req.body, farmer: req.user._id, status:'pending_approval', isAvailable:false });
    res.status(201).json({ success:true, data:{ product } });
  } catch(e) { res.status(400).json({ success:false, error:e.message }); }
});

/* ── GET /api/products/:id ── single product + view tracking ── */
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id,{ $inc:{views:1} },{ new:true }).populate('farmer','name email phone farmerProfile').lean();
    if (!product) return res.status(404).json({ success:false, error:'Product not found' });
    res.json({ success:true, data:{ product } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/products/:id ── farmer edits → reverts to pending ── */
router.patch('/:id', restrictTo('farmer','admin'), async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.user.role === 'farmer') { updates.status = 'pending_approval'; updates.isAvailable = false; delete updates.farmer; }
    const product = await Product.findOneAndUpdate(
      { _id:req.params.id, ...(req.user.role==='farmer'?{farmer:req.user._id}:{}) },
      updates, { new:true, runValidators:true }
    );
    if (!product) return res.status(404).json({ success:false, error:'Product not found or not yours' });
    res.json({ success:true, data:{ product } });
  } catch(e) { res.status(400).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/products/:id/archive ── */
router.patch('/:id/archive', restrictTo('farmer','admin'), async (req, res) => {
  try {
    const product = await Product.findOneAndUpdate(
      { _id:req.params.id, ...(req.user.role==='farmer'?{farmer:req.user._id}:{}) },
      { status:'archived', isAvailable:false }, { new:true }
    );
    if (!product) return res.status(404).json({ success:false, error:'Product not found' });
    res.json({ success:true, data:{ product } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/products/:id/approve ── admin approves ── */
router.patch('/:id/approve', restrictTo('admin'), async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id,{ status:'approved', isAvailable:true, approvedAt:new Date(), approvedBy:req.user._id },{ new:true });
    if (!product) return res.status(404).json({ success:false, error:'Product not found' });
    res.json({ success:true, data:{ product } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/products/:id/reject ── admin rejects with reason ── */
router.patch('/:id/reject', restrictTo('admin'), async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id,{ status:'rejected', rejectionReason:req.body.reason, isAvailable:false },{ new:true });
    if (!product) return res.status(404).json({ success:false, error:'Product not found' });
    res.json({ success:true, data:{ product } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/products/:id/feature ── admin features ── */
router.patch('/:id/feature', restrictTo('admin'), async (req, res) => {
  try {
    const { featured=true, days=30, boost=15 } = req.body;
    const featuredUntil = new Date(Date.now() + days*24*3600000);
    const product = await Product.findByIdAndUpdate(req.params.id,{ featuredUntil, searchBoost:boost, status:'approved', isAvailable:true },{ new:true });
    res.json({ success:true, data:{ product } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── POST /api/products/:id/reviews ── buyer submits review ── */
router.post('/:id/reviews', restrictTo('buyer'), async (req, res) => {
  try {
    const { rating, comment, qualityRating, packagingRating } = req.body;
    if (!rating || rating<1 || rating>5) return res.status(400).json({ success:false, error:'Rating must be 1-5' });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success:false, error:'Product not found' });
    product.reviews.push({ reviewer:req.user._id, rating, comment, qualityRating, packagingRating, createdAt:new Date() });
    await product.recalcRating();
    await product.save();
    res.json({ success:true, data:{ averageRating:product.averageRating, reviewCount:product.reviewCount } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/products/:id/stock ── farmer quick stock update ── */
router.patch('/:id/stock', restrictTo('farmer','admin'), async (req, res) => {
  try {
    const { qty, operation='set' } = req.body;
    const update = operation==='add' ? { $inc:{availableQty:Number(qty)} } : { availableQty:Number(qty) };
    const product = await Product.findOneAndUpdate(
      { _id:req.params.id, ...(req.user.role==='farmer'?{farmer:req.user._id}:{}) },
      update, { new:true }
    );
    if (!product) return res.status(404).json({ success:false, error:'Product not found' });
    res.json({ success:true, data:{ product } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

module.exports = router;
