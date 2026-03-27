'use strict';
const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const SupplyOrder = require('../models/SupplyOrder');

router.use(protect);

router.get('/orders', async (req, res) => {
  const { status, supplierId, limit = 50, page = 1 } = req.query;
  const q = { farm: req.user._id };
  if (status) q.status = status;
  if (supplierId) q.supplierId = supplierId;
  const [orders, total] = await Promise.all([
    SupplyOrder.find(q).sort({ createdAt: -1 }).limit(Number(limit)).skip((Number(page)-1)*Number(limit)),
    SupplyOrder.countDocuments(q),
  ]);
  res.json({ success: true, data: orders, total });
});

router.get('/orders/stats', async (req, res) => {
  const farm = req.user._id;
  const stats = await SupplyOrder.aggregate([
    { $match: { farm } },
    { $group: { _id: '$status', count: { $sum: 1 }, totalValue: { $sum: '$total' } } },
  ]);
  const totalSpend = await SupplyOrder.aggregate([
    { $match: { farm, status: { $ne: 'cancelled' } } },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);
  res.json({ success: true, data: { byStatus: stats, totalSpend: totalSpend[0]?.total || 0 } });
});

router.post('/orders', async (req, res) => {
  const order = await SupplyOrder.create({ ...req.body, farm: req.user._id });
  res.status(201).json({ success: true, data: order });
});

router.patch('/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  const order = await SupplyOrder.findOneAndUpdate({ _id: req.params.id, farm: req.user._id }, { status, updatedAt: new Date() }, { new: true });
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
  res.json({ success: true, data: order });
});

router.delete('/orders/:id', async (req, res) => {
  await SupplyOrder.findOneAndDelete({ _id: req.params.id, farm: req.user._id });
  res.json({ success: true, message: 'Order deleted.' });
});

module.exports = router;
