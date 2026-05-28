'use strict';
const express = require('express');
const router  = express.Router();
const Product = require('../models/Product');
const { protect, isFarmerOrAdmin, isAdmin, restrictTo } = require('../middlewares/auth');

// ── Public: browse approved products ─────────────────────────────
router.get('/', async (req, res) => {
  const { category, state, maxPrice, minPrice, organic, search, page = 1, limit = 20 } = req.query;
  const filter = { status: 'approved', isAvailable: true };
  if (category) filter.category = category;
  if (state)    filter['location.state'] = state;
  if (organic)  filter.isOrganic = organic === 'true';
  if (minPrice || maxPrice) filter.pricePerUnit = {};
  if (minPrice) filter.pricePerUnit.$gte = Number(minPrice);
  if (maxPrice) filter.pricePerUnit.$lte = Number(maxPrice);
  if (search)   filter.$text = { $search: search };
  const skip     = (page - 1) * limit;
  const total    = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('farmer', 'name avatar farmerProfile')
    .sort({ isFeatured: -1, createdAt: -1 }).skip(skip).limit(Number(limit));
  res.json({ success: true, total, data: { products } });
});

router.get('/:id', async (req, res) => {
  const product = await Product.findById(req.params.id).populate('farmer', 'name avatar phone farmerProfile');
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  product.views += 1;
  await product.save({ validateBeforeSave: false });
  res.json({ success: true, data: { product } });
});

// ── Authenticated routes ──────────────────────────────────────────
router.use(protect);

// ── Farmer: create product ────────────────────────────────────────
router.post('/', isFarmerOrAdmin, async (req, res) => {
  const product = await Product.create({ ...req.body, farmer: req.user._id, status: 'pending_approval' });
  res.status(201).json({ success: true, data: { product } });
});

// ── Farmer: get own products ──────────────────────────────────────
router.get('/mine/all', isFarmerOrAdmin, async (req, res) => {
  const { status } = req.query;
  const filter = req.user.role === 'admin' ? {} : { farmer: req.user._id };
  if (status) filter.status = status;
  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: { products } });
});

// ── Farmer: update own product ────────────────────────────────────
router.patch('/:id', isFarmerOrAdmin, async (req, res) => {
  const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, farmer: req.user._id };
  const product = await Product.findOneAndUpdate(filter, req.body, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  res.json({ success: true, data: { product } });
});

router.delete('/:id', isFarmerOrAdmin, async (req, res) => {
  const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, farmer: req.user._id };
  const product = await Product.findOneAndUpdate(filter, { status: 'archived' }, { new: true });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  res.json({ success: true, message: 'Product archived.' });
});

// ── Admin: approve / reject ───────────────────────────────────────
router.patch('/:id/approve', isAdmin, async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { status: 'approved', approvedBy: req.user._id, approvedAt: new Date() },
    { new: true }
  );
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  res.json({ success: true, data: { product } });
});

router.patch('/:id/reject', isAdmin, async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { status: 'rejected', rejectedReason: req.body.reason },
    { new: true }
  );
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  res.json({ success: true, data: { product } });
});

router.patch('/:id/feature', isAdmin, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { isFeatured: req.body.featured }, { new: true });
  res.json({ success: true, data: { product } });
});

module.exports = router;
