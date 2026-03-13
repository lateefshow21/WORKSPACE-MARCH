'use strict';
const express = require('express');
const router  = express.Router();
const Product = require('../models/Product');
const { protect, isFarmerOrAdmin, isAdmin } = require('../middlewares/auth');

// ── Public routes ─────────────────────────────────────────────────
router.get('/', async (req, res) => {
  const { category, state, maxPrice, minPrice, organic, search, grade, page = 1, limit = 20, sort = 'featured' } = req.query;
  const filter = { status: 'approved', isAvailable: true };
  if (category)  filter.category     = category;
  if (state)     filter['location.state'] = state;
  if (grade)     filter.grade        = grade;
  if (organic === 'true') filter.isOrganic = true;
  if (minPrice)  filter.pricePerUnit = { ...(filter.pricePerUnit||{}), $gte: Number(minPrice) };
  if (maxPrice)  filter.pricePerUnit = { ...(filter.pricePerUnit||{}), $lte: Number(maxPrice) };
  if (search)    filter.$text        = { $search: search };
  const sortMap = { featured: { isFeatured: -1, searchBoost: -1, createdAt: -1 }, newest: { createdAt: -1 }, price_asc: { pricePerUnit: 1 }, price_desc: { pricePerUnit: -1 }, rating: { averageRating: -1 } };
  const sortQ = sortMap[sort] || sortMap.featured;
  const skip  = (page-1)*limit;
  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter).populate('farmer','name avatar farmerProfile').sort(sortQ).skip(skip).limit(Number(limit)),
  ]);
  res.json({ success: true, total, page: Number(page), pages: Math.ceil(total/limit), data: { products } });
});

router.get('/categories', async (req, res) => {
  const cats = await Product.aggregate([
    { $match: { status: 'approved', isAvailable: true } },
    { $group: { _id: '$category', count: { $sum: 1 }, avgPrice: { $avg: '$pricePerUnit' } } },
    { $sort: { count: -1 } },
  ]);
  res.json({ success: true, data: { categories: cats } });
});

router.get('/:id', async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('farmer','name avatar phone farmerProfile')
    .populate('reviews.buyer','name avatar buyerProfile');
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  if (product.status !== 'approved') {
    if (!req.headers.authorization) return res.status(404).json({ success: false, message: 'Product not found.' });
  }
  product.views += 1;
  await product.save({ validateBeforeSave: false });
  res.json({ success: true, data: { product } });
});

// ── Authenticated routes ──────────────────────────────────────────
router.use(protect);

// Farmer: get own products
router.get('/mine/all', isFarmerOrAdmin, async (req, res) => {
  const { status } = req.query;
  const filter = req.user.role === 'admin' ? {} : { farmer: req.user._id };
  if (status) filter.status = status;
  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: { products, count: products.length } });
});

// Farmer: create product
router.post('/', isFarmerOrAdmin, async (req, res) => {
  const product = await Product.create({ ...req.body, farmer: req.user._id, status: 'pending_approval' });
  res.status(201).json({ success: true, data: { product } });
});

// Farmer: update own product
router.patch('/:id', isFarmerOrAdmin, async (req, res) => {
  const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, farmer: req.user._id };
  // If farmer edits approved product, put back to pending
  if (req.user.role === 'farmer') req.body.status = 'pending_approval';
  const product = await Product.findOneAndUpdate(filter, req.body, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  res.json({ success: true, data: { product } });
});

router.delete('/:id', isFarmerOrAdmin, async (req, res) => {
  const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, farmer: req.user._id };
  const product = await Product.findOneAndUpdate(filter, { status: 'archived', isAvailable: false }, { new: true });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  res.json({ success: true, message: 'Product archived.' });
});

// Buyer: post review
router.post('/:id/review', async (req, res) => {
  if (req.user.role !== 'buyer') return res.status(403).json({ success: false, message: 'Buyers only.' });
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  const existingReview = product.reviews?.find(r => r.buyer?.toString() === req.user._id.toString());
  if (existingReview) return res.status(400).json({ success: false, message: 'You have already reviewed this product.' });
  product.reviews = product.reviews || [];
  product.reviews.push({ buyer: req.user._id, rating: req.body.rating, review: req.body.review, verified: req.body.verified || false });
  product.recalcRating();
  await product.save();
  res.json({ success: true, data: { product } });
});

// Admin: approve
router.patch('/:id/approve', isAdmin, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, {
    status: 'approved', approvedBy: req.user._id, approvedAt: new Date(), isAvailable: true,
  }, { new: true }).populate('farmer','name email');
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  res.json({ success: true, data: { product } });
});

// Admin: reject
router.patch('/:id/reject', isAdmin, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, {
    status: 'rejected', rejectedBy: req.user._id, rejectedAt: new Date(), rejectionReason: req.body.reason, isAvailable: false,
  }, { new: true }).populate('farmer','name email');
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  res.json({ success: true, data: { product } });
});

// Admin: feature a product
router.patch('/:id/feature', isAdmin, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, {
    isFeatured: req.body.featured !== false,
    featuredUntil: req.body.days ? new Date(Date.now() + req.body.days*86400000) : null,
    searchBoost: req.body.boost || 10,
  }, { new: true });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  res.json({ success: true, data: { product } });
});

// Admin: get all products with filters
router.get('/admin/all', isAdmin, async (req, res) => {
  const { status, category, page = 1, limit = 50 } = req.query;
  const filter = {};
  if (status)   filter.status   = status;
  if (category) filter.category = category;
  const skip = (page-1)*limit;
  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter).populate('farmer','name email farmerProfile').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
  ]);
  res.json({ success: true, total, data: { products } });
});

// Farmer stats
router.get('/stats/farmer', isFarmerOrAdmin, async (req, res) => {
  const farmerId = req.user._id;
  const [total, approved, pending, archived, topProducts] = await Promise.all([
    Product.countDocuments({ farmer: farmerId }),
    Product.countDocuments({ farmer: farmerId, status: 'approved' }),
    Product.countDocuments({ farmer: farmerId, status: 'pending_approval' }),
    Product.countDocuments({ farmer: farmerId, status: 'archived' }),
    Product.find({ farmer: farmerId, status: 'approved' }).sort({ totalOrders: -1 }).limit(5).select('name pricePerUnit unit totalOrders views averageRating'),
  ]);
  res.json({ success: true, data: { total, approved, pending, archived, topProducts } });
});

module.exports = router;
