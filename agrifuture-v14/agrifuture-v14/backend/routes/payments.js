'use strict';
/**
 * Payments route — v14 Zenith
 * Handles payment records for orders (buyer pays farmer via platform)
 */
const express = require('express');
const router  = express.Router();
const Order   = require('../models/Order');
const { protect, isBuyer, isFarmerOrAdmin, isAdmin } = require('../middlewares/auth');

router.use(protect);

// GET /api/payments — get payment history for current user
router.get('/', async (req, res) => {
  const role = req.user.role;
  let filter = {};
  if      (role === 'buyer')       filter.buyer  = req.user._id;
  else if (role === 'farmer')      filter.farmer = req.user._id;
  else if (role === 'transporter') filter.transporter = req.user._id;
  // admin sees all

  const orders = await Order.find({ ...filter, paymentStatus: { $in: ['paid','pending','refunded'] } })
    .populate('buyer farmer transporter', 'name email')
    .select('orderNumber totalAmount paymentStatus paymentMethod paymentRef paymentPaidAt buyer farmer transporter deliveryFee createdAt')
    .sort({ createdAt: -1 })
    .limit(100);

  // Compute summary
  const paid    = orders.filter(o => o.paymentStatus === 'paid').reduce((s,o) => s + o.totalAmount, 0);
  const pending = orders.filter(o => o.paymentStatus === 'pending').reduce((s,o) => s + o.totalAmount, 0);

  res.json({ success: true, data: { payments: orders, summary: { paid, pending, count: orders.length } } });
});

// POST /api/payments/:orderId/initiate — buyer initiates payment
router.post('/:orderId/initiate', isBuyer, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.orderId, buyer: req.user._id });
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
  if (order.paymentStatus === 'paid') return res.status(400).json({ success: false, message: 'Already paid.' });

  // Simulate payment gateway initiation
  const ref = `PAY-${Date.now()}-${Math.random().toString(36).slice(2,7).toUpperCase()}`;
  order.paymentStatus = 'pending';
  order.paymentRef    = ref;
  order.paymentMethod = req.body.method || 'bank_transfer';
  if (order.status === 'confirmed') order.status = 'payment_pending';
  await order.save();

  res.json({ success: true, data: { ref, amount: order.totalAmount, order } });
});

// POST /api/payments/:orderId/confirm — admin or webhook confirms payment
router.post('/:orderId/confirm', isAdmin, async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
  order.paymentStatus  = 'paid';
  order.paymentPaidAt  = new Date();
  if (order.status === 'payment_pending') order.status = 'paid';
  await order.save();
  res.json({ success: true, data: { order } });
});

// GET /api/payments/stats — payment stats for dashboard
router.get('/stats/summary', async (req, res) => {
  const role = req.user.role;
  let matchField = role === 'buyer' ? 'buyer' : role === 'farmer' ? 'farmer' : role === 'transporter' ? 'transporter' : null;
  const match = matchField ? { [matchField]: req.user._id } : {};

  const [paidAgg, pendingAgg, monthlyAgg] = await Promise.all([
    Order.aggregate([
      { $match: { ...match, paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }
    ]),
    Order.aggregate([
      { $match: { ...match, paymentStatus: 'pending' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }
    ]),
    Order.aggregate([
      { $match: { ...match, paymentStatus: 'paid', paymentPaidAt: { $gte: new Date(new Date().setDate(1)) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$paymentPaidAt' } }, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]),
  ]);

  res.json({
    success: true,
    data: {
      totalPaid:    paidAgg[0]?.total    || 0,
      paidCount:    paidAgg[0]?.count    || 0,
      totalPending: pendingAgg[0]?.total || 0,
      pendingCount: pendingAgg[0]?.count || 0,
      monthly:      monthlyAgg,
    }
  });
});

module.exports = router;
