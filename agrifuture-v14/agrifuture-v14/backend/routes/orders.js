'use strict';
const express = require('express');
const router  = express.Router();
const Order   = require('../models/Order');
const { protect, requirePermission, isBuyer, isFarmerOrAdmin, isTransporterOrAdmin } = require('../middlewares/auth');

router.use(protect);

// ── Buyer: place order ────────────────────────────────────────────
router.post('/', isBuyer, async (req, res) => {
  const order = await Order.create({ ...req.body, buyer: req.user._id, status: 'pending' });
  res.status(201).json({ success: true, data: { order } });
});

// ── All roles: get their own orders ──────────────────────────────
router.get('/', async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  let filter = {};
  if      (req.user.role === 'buyer')       filter.buyer       = req.user._id;
  else if (req.user.role === 'farmer')      filter.farmer      = req.user._id;
  else if (req.user.role === 'transporter') filter.transporter = req.user._id;
  // admin sees all
  if (status) filter.status = status;
  const skip   = (page - 1) * limit;
  const total  = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate('buyer', 'name email phone avatar buyerProfile')
    .populate('farmer', 'name email phone avatar farmerProfile')
    .populate('transporter', 'name email phone avatar transporterProfile')
    .sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
  res.json({ success: true, total, data: { orders } });
});

// ── Get single order ─────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('buyer farmer transporter', 'name email phone avatar role farmerProfile buyerProfile transporterProfile');
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
  // Access check — must be buyer, farmer, transporter on order, or admin
  const ids = [order.buyer?._id, order.farmer?._id, order.transporter?._id].filter(Boolean).map(String);
  if (req.user.role !== 'admin' && !ids.includes(req.user._id.toString())) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }
  res.json({ success: true, data: { order } });
});

// ── Farmer: confirm / reject order ───────────────────────────────
router.patch('/:id/confirm', isFarmerOrAdmin, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, farmer: req.user._id });
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
  order.status = 'confirmed';
  order.farmerNotes = req.body.notes;
  await order.save();
  res.json({ success: true, data: { order } });
});

router.patch('/:id/cancel', async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
  const isOwner = [order.buyer, order.farmer].map(String).includes(req.user._id.toString());
  if (!isOwner && req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Access denied.' });
  order.status = 'cancelled';
  await order.save();
  res.json({ success: true, data: { order } });
});

// ── Farmer: update order status (preparing, ready_for_pickup) ────
router.patch('/:id/status', async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

  const allowedTransitions = {
    farmer:      { confirmed:['preparing'], preparing:['ready_for_pickup'] },
    transporter: { ready_for_pickup:['picked_up'], picked_up:['in_transit'], in_transit:['delivered'] },
    buyer:       { delivered:['completed'] },
    admin:       { '*': '*' },
  };

  const role = req.user.role;
  const transitions = allowedTransitions[role];
  const allowed = transitions?.['*'] === '*' || transitions?.[order.status]?.includes(req.body.status);
  if (!allowed) {
    return res.status(400).json({ success: false, message: `Cannot transition from ${order.status} to ${req.body.status} as ${role}.` });
  }
  order.status = req.body.status;
  order.timeline.push({ status: req.body.status, note: req.body.note, updatedBy: req.user._id, updatedAt: new Date() });
  await order.save();
  res.json({ success: true, data: { order } });
});

// ── Buyer: review after completion ───────────────────────────────
router.patch('/:id/review', isBuyer, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, buyer: req.user._id, status: 'completed' });
  if (!order) return res.status(404).json({ success: false, message: 'Order not found or not completed.' });
  order.review = { ...req.body, reviewedAt: new Date() };
  await order.save();
  res.json({ success: true, data: { order } });
});

// ── Admin: get all orders ─────────────────────────────────────────
router.get('/admin/all', require('../middlewares/auth').isAdmin, async (req, res) => {
  const { status, role, page = 1, limit = 50 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  const skip   = (page - 1) * limit;
  const total  = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate('buyer farmer transporter', 'name email role')
    .sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
  res.json({ success: true, total, data: { orders } });
});

module.exports = router;
