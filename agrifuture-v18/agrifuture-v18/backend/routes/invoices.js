'use strict';
/**
 * Invoices route — v14 Zenith
 * Auto-generates invoices from completed/paid orders
 */
const express = require('express');
const router  = express.Router();
const Order   = require('../models/Order');
const { protect, isBuyer, isAdmin } = require('../middlewares/auth');

router.use(protect);

const buildInvoice = (order) => ({
  invoiceNumber: `INV-${order.orderNumber}`,
  order:         order._id,
  orderNumber:   order.orderNumber,
  buyer:         order.buyer,
  farmer:        order.farmer,
  items:         order.items,
  subtotal:      order.subtotal,
  deliveryFee:   order.deliveryFee || 0,
  taxRate:       0.075,
  taxAmount:     Math.round(order.subtotal * 0.075),
  discount:      order.discount || 0,
  totalAmount:   order.totalAmount,
  currency:      order.currency || 'NGN',
  paymentStatus: order.paymentStatus,
  paymentMethod: order.paymentMethod,
  paymentRef:    order.paymentRef,
  dueDate:       new Date(new Date(order.createdAt).getTime() + 14 * 24 * 60 * 60 * 1000),
  issuedAt:      order.createdAt,
  paidAt:        order.paymentPaidAt,
  status:        order.paymentStatus === 'paid' ? 'paid' : new Date() > new Date(order.createdAt).getTime() + 14 * 86400000 ? 'overdue' : 'pending',
});

// GET /api/invoices — list invoices for current user
router.get('/', async (req, res) => {
  const role = req.user.role;
  let filter = { status: { $nin: ['pending', 'cancelled'] } };
  if      (role === 'buyer')  filter.buyer  = req.user._id;
  else if (role === 'farmer') filter.farmer = req.user._id;
  // admin sees all

  const orders = await Order.find(filter)
    .populate('buyer farmer', 'name email phone buyerProfile farmerProfile')
    .sort({ createdAt: -1 })
    .limit(200);

  const invoices = orders.map(buildInvoice);
  res.json({ success: true, data: { invoices, count: invoices.length } });
});

// GET /api/invoices/:orderId — single invoice
router.get('/:orderId', async (req, res) => {
  const order = await Order.findById(req.params.orderId)
    .populate('buyer', 'name email phone buyerProfile')
    .populate('farmer', 'name email phone farmerProfile')
    .populate('transporter', 'name email phone transporterProfile');
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
  const ids = [order.buyer?._id, order.farmer?._id].filter(Boolean).map(String);
  if (req.user.role !== 'admin' && !ids.includes(req.user._id.toString())) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }
  res.json({ success: true, data: { invoice: buildInvoice(order) } });
});

// GET /api/invoices/stats/summary — invoice stats
router.get('/stats/summary', async (req, res) => {
  const role   = req.user.role;
  const filter = role === 'buyer' ? { buyer: req.user._id } : role === 'farmer' ? { farmer: req.user._id } : {};
  const orders = await Order.find({ ...filter, status: { $nin: ['pending','cancelled'] } });
  const invoices = orders.map(buildInvoice);
  const paid    = invoices.filter(i => i.status === 'paid').reduce((s,i) => s + i.totalAmount, 0);
  const pending = invoices.filter(i => i.status === 'pending').reduce((s,i) => s + i.totalAmount, 0);
  const overdue = invoices.filter(i => i.status === 'overdue').reduce((s,i) => s + i.totalAmount, 0);
  res.json({ success: true, data: { paid, pending, overdue, total: invoices.length } });
});

module.exports = router;
