'use strict';
const express = require('express');
const router  = express.Router();
const Order   = require('../models/Order');
const User    = require('../models/User');
const { protect, isBuyer } = require('../middlewares/auth');

router.use(protect);

// POST /api/reviews/:orderId — buyer submits review after completion
router.post('/:orderId', isBuyer, async (req, res) => {
  const { farmerRating, farmerReview, transporterRating, transporterReview } = req.body;
  const order = await Order.findOne({ _id: req.params.orderId, buyer: req.user._id, status: 'completed' });
  if (!order) return res.status(404).json({ success: false, message: 'Order not found or not completed.' });
  order.review = { farmerRating, farmerReview, transporterRating, transporterReview, buyerRating: req.body.buyerRating, reviewedAt: new Date() };
  await order.save();
  res.json({ success: true, data: { review: order.review } });
});

// GET /api/reviews/farmer/:farmerId — get reviews for a farmer
router.get('/farmer/:farmerId', async (req, res) => {
  const orders = await Order.find({ farmer: req.params.farmerId, 'review.farmerRating': { $exists: true } })
    .populate('buyer', 'name avatar buyerProfile')
    .select('review createdAt orderNumber items')
    .sort({ createdAt: -1 }).limit(50);
  const reviews = orders.map(o => ({ ...o.review?.toObject(), orderNumber: o.orderNumber, buyer: o.buyer, items: o.items, date: o.createdAt }));
  const avg = reviews.length ? reviews.reduce((s,r) => s + (r.farmerRating||0), 0) / reviews.length : 0;
  res.json({ success: true, data: { reviews, averageRating: Math.round(avg * 10) / 10, totalReviews: reviews.length } });
});

module.exports = router;
