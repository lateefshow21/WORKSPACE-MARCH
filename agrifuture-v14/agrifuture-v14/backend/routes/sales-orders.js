const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const SalesOrder = require('../models/SalesOrder');

// GET all sales orders
router.get('/', auth, async (req, res) => {
  try {
    const { status, paymentStatus, buyer, crop } = req.query;
    const filter = { farm: req.user.farm };
    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    if (buyer) filter['buyer.name'] = new RegExp(buyer, 'i');

    const orders = await SalesOrder.find(filter).sort({ createdAt: -1 }).limit(500);
    const total = orders.reduce((s, o) => s + o.totalAmount, 0);
    const pending = orders.filter(o => o.paymentStatus === 'pending').reduce((s, o) => s + o.totalAmount, 0);

    res.json({ success: true, data: orders, count: orders.length, meta: { totalValue: total, pendingPayments: pending } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET single order
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await SalesOrder.findOne({ _id: req.params.id, farm: req.user.farm });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create order
router.post('/', auth, async (req, res) => {
  try {
    const order = new SalesOrder({ ...req.body, farm: req.user.farm, createdBy: req.user._id });
    await order.save();
    res.status(201).json({ success: true, data: order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT update order
router.put('/:id', auth, async (req, res) => {
  try {
    const order = await SalesOrder.findOneAndUpdate(
      { _id: req.params.id, farm: req.user.farm },
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!order) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PATCH update status/payment
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status, paymentStatus, notes } = req.body;
    const update = { updatedAt: new Date() };
    if (status) { update.status = status; if (status === 'delivered') update.deliveredAt = new Date(); }
    if (paymentStatus) { update.paymentStatus = paymentStatus; if (paymentStatus === 'paid') update.paidAt = new Date(); }
    if (notes) update.notes = notes;
    const order = await SalesOrder.findOneAndUpdate({ _id: req.params.id, farm: req.user.farm }, update, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE order
router.delete('/:id', auth, async (req, res) => {
  try {
    const order = await SalesOrder.findOne({ _id: req.params.id, farm: req.user.farm });
    if (!order) return res.status(404).json({ success: false, message: 'Not found.' });
    if (!['draft', 'cancelled'].includes(order.status)) return res.status(400).json({ success: false, message: 'Only draft or cancelled orders can be deleted.' });
    await order.deleteOne();
    res.json({ success: true, message: 'Order deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
