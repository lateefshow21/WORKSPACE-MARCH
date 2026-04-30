'use strict';
/**
 * Platform stats route — v14 Zenith
 * Powers admin dashboards with real aggregated data
 */
const express = require('express');
const router  = express.Router();
const Order   = require('../models/Order');
const Product = require('../models/Product');
const Shipment= require('../models/Shipment');
const Dispute = require('../models/Dispute');
const User    = require('../models/User');
const { protect, isAdmin } = require('../middlewares/auth');

router.use(protect, isAdmin);

router.get('/stats', async (req, res) => {
  const [
    totalUsers, farmers, buyers, transporters,
    totalOrders, activeOrders, totalGMV,
    pendingProducts, openDisputes,
    activeShipments,
    revenueByMonth,
    recentUsers,
  ] = await Promise.all([
    User.countDocuments({ status: { $ne: 'deleted' } }),
    User.countDocuments({ role: 'farmer' }),
    User.countDocuments({ role: 'buyer' }),
    User.countDocuments({ role: 'transporter' }),
    Order.countDocuments(),
    Order.countDocuments({ status: { $nin: ['completed','cancelled','refunded'] } }),
    Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    Product.countDocuments({ status: 'pending_approval' }),
    Dispute.countDocuments({ status: { $in: ['open','under_review'] } }),
    Shipment.countDocuments({ status: { $in: ['accepted','picked_up','in_transit'] } }),
    Order.aggregate([
      { $match: { paymentStatus: 'paid', paymentPaidAt: { $gte: new Date(Date.now() - 180*86400000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$paymentPaidAt' } }, gmv: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]),
    User.find({ status: { $ne: 'deleted' } }).sort({ createdAt: -1 }).limit(10).select('name email role status createdAt'),
  ]);

  res.json({
    success: true,
    data: {
      users:  { total: totalUsers, farmers, buyers, transporters, pendingVerification: await User.countDocuments({ status: 'pending_verification' }) },
      orders: { total: totalOrders, active: activeOrders, gmv: totalGMV[0]?.total || 0 },
      pendingProducts, openDisputes, activeShipments,
      revenueByMonth, recentUsers,
    }
  });
});

router.get('/activity', async (req, res) => {
  const [recentOrders, recentDisputes, recentUsers] = await Promise.all([
    Order.find().sort({ createdAt: -1 }).limit(10).populate('buyer farmer', 'name role').select('orderNumber totalAmount status createdAt'),
    Dispute.find().sort({ createdAt: -1 }).limit(5).populate('raisedBy', 'name role').select('disputeNumber type status priority createdAt'),
    User.find().sort({ createdAt: -1 }).limit(5).select('name role status createdAt email'),
  ]);
  res.json({ success: true, data: { recentOrders, recentDisputes, recentUsers } });
});

module.exports = router;
