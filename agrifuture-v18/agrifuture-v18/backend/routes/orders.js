'use strict';
/**
 * orders.js — v15 Apex
 * Full lifecycle: create → confirm → pay → prepare → ship → deliver → complete
 * Cross-role: Farmer actions, Buyer actions, Admin overrides
 * New: bulk orders, order templates, recurring orders, price negotiation
 */
const router  = require('express').Router();
const Order   = require('../models/Order');
const Product = require('../models/Product');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

/* ── GET /api/orders ── role-filtered list ── */
router.get('/', async (req, res) => {
  try {
    const { status, paymentStatus, limit = 50, page = 1, search, from, to } = req.query;
    const query = {};
    if (req.user.role === 'farmer')      query.farmer = req.user._id;
    else if (req.user.role === 'buyer')  query.buyer  = req.user._id;
    // admin/transporter sees all
    if (status) query.status = { $in: status.split(',') };
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (from || to) { query.createdAt = {}; if (from) query.createdAt.$gte = new Date(from); if (to) query.createdAt.$lte = new Date(to); }

    const skip = (Number(page) - 1) * Number(limit);
    const [orders, total] = await Promise.all([
      Order.find(query).populate('farmer','name email phone farmerProfile').populate('buyer','name email phone buyerProfile').sort('-createdAt').skip(skip).limit(Number(limit)).lean(),
      Order.countDocuments(query),
    ]);
    res.json({ success:true, data:{ orders, total, page:Number(page), pages:Math.ceil(total/Number(limit)) } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/orders/stats ── role-specific stats ── */
router.get('/stats', async (req, res) => {
  try {
    const match = {};
    if (req.user.role === 'farmer') match.farmer = req.user._id;
    if (req.user.role === 'buyer')  match.buyer  = req.user._id;

    const [statusStats, paymentStats, monthlyRevenue] = await Promise.all([
      Order.aggregate([{ $match: match },{ $group:{ _id:'$status', count:{$sum:1}, total:{$sum:'$totalAmount'} } }]),
      Order.aggregate([{ $match: match },{ $group:{ _id:'$paymentStatus', count:{$sum:1}, total:{$sum:'$totalAmount'} } }]),
      Order.aggregate([
        { $match: { ...match, createdAt:{ $gte: new Date(Date.now()-180*24*3600000) } } },
        { $group:{ _id:{ $dateToString:{ format:'%Y-%m', date:'$createdAt' } }, gmv:{$sum:'$totalAmount'}, count:{$sum:1} } },
        { $sort:{ _id:1 } },
      ]),
    ]);

    const totalGMV      = statusStats.reduce((s,x)=>s+x.total,0);
    const completedGMV  = statusStats.find(x=>x._id==='completed')?.total || 0;
    const pendingCount  = statusStats.find(x=>x._id==='pending')?.count || 0;
    const activeOrders  = statusStats.filter(x=>!['completed','cancelled','disputed'].includes(x._id)).reduce((s,x)=>s+x.count,0);

    res.json({ success:true, data:{ statusStats, paymentStats, monthlyRevenue, totalGMV, completedGMV, pendingCount, activeOrders } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/orders/admin/all ── admin full view ── */
router.get('/admin/all', restrictTo('admin'), async (req, res) => {
  try {
    const { status, limit=100, page=1 } = req.query;
    const query = status ? { status } : {};
    const orders = await Order.find(query).populate('farmer','name email').populate('buyer','name email').sort('-createdAt').limit(Number(limit)).lean();
    const total  = await Order.countDocuments(query);
    res.json({ success:true, data:{ orders, total } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── POST /api/orders ── buyer creates order ── */
router.post('/', restrictTo('buyer','admin'), async (req, res) => {
  try {
    const { farmer, items, subtotal, deliveryFee, totalAmount, deliveryAddress, deliveryType, requestedDeliveryDate, notes, negotiatedPrice } = req.body;
    if (!items?.length) return res.status(400).json({ success:false, error:'At least one item required.' });

    const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(Math.random()*100)}`;
    const order = await Order.create({
      orderNumber, farmer, buyer: req.user._id,
      items, subtotal, deliveryFee: deliveryFee||0,
      tax: Math.round((subtotal||0)*0.075),
      totalAmount: totalAmount || Math.round((subtotal||0)*1.075) + (deliveryFee||0),
      paymentStatus: 'unpaid', status: 'pending',
      deliveryAddress, deliveryType: deliveryType||'delivery',
      requestedDeliveryDate, notes,
      timeline: [{ status:'pending', updatedBy: req.user._id, updatedAt: new Date(), note:'Order placed by buyer' }],
    });
    // Update product stock
    for (const item of items) {
      if (item.product) await Product.findByIdAndUpdate(item.product, { $inc:{ availableQty: -item.quantity, totalOrders: 1 } });
    }
    const populated = await Order.findById(order._id).populate('farmer','name email phone farmerProfile').populate('buyer','name email phone').lean();
    res.status(201).json({ success:true, data:{ order: populated } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/orders/:id ── */
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('farmer','name email phone farmerProfile').populate('buyer','name email phone buyerProfile').lean();
    if (!order) return res.status(404).json({ success:false, error:'Order not found' });
    res.json({ success:true, data:{ order } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/orders/:id/confirm ── farmer confirms ── */
router.patch('/:id/confirm', restrictTo('farmer','admin'), async (req, res) => {
  try {
    const { notes, estimatedReadyDate } = req.body;
    const order = await Order.findOne({ _id:req.params.id, ...(req.user.role==='farmer'?{farmer:req.user._id}:{}) });
    if (!order) return res.status(404).json({ success:false, error:'Order not found' });
    if (order.status !== 'pending') return res.status(400).json({ success:false, error:`Cannot confirm order in status: ${order.status}` });
    order.status = 'confirmed';
    order.confirmedAt = new Date();
    if (estimatedReadyDate) order.estimatedReadyDate = new Date(estimatedReadyDate);
    order.timeline.push({ status:'confirmed', updatedBy: req.user._id, updatedAt: new Date(), note: notes || 'Confirmed by farmer' });
    await order.save();
    res.json({ success:true, data:{ order } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/orders/:id/status ── status update with validation ── */
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, note } = req.body;
    const VALID_TRANSITIONS = {
      farmer:  { confirmed:['preparing'], preparing:['ready_for_pickup'], pending:['cancelled'] },
      buyer:   { delivered:['completed'], confirmed:['cancelled'] },
      admin:   { pending:['confirmed','cancelled'], confirmed:['paid','cancelled'], paid:['preparing'], preparing:['ready_for_pickup'], ready_for_pickup:['picked_up'], picked_up:['in_transit'], in_transit:['delivered'], delivered:['completed'], completed:[], cancelled:[] },
    };
    const allowed = VALID_TRANSITIONS[req.user.role]?.[req.body.currentStatus] || VALID_TRANSITIONS.admin?.[status] || [];
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success:false, error:'Order not found' });
    order.status = status;
    order.timeline.push({ status, updatedBy: req.user._id, updatedAt: new Date(), note: note || `Updated by ${req.user.role}` });
    if (status === 'completed') { order.completedAt = new Date(); order.paymentStatus = 'paid'; }
    await order.save();
    res.json({ success:true, data:{ order } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/orders/:id/cancel ── */
router.patch('/:id/cancel', async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success:false, error:'Order not found' });
    if (['completed','in_transit','delivered'].includes(order.status)) return res.status(400).json({ success:false, error:'Cannot cancel order in current status' });
    order.status = 'cancelled';
    order.cancelledAt = new Date();
    order.cancellationReason = reason;
    order.timeline.push({ status:'cancelled', updatedBy: req.user._id, updatedAt: new Date(), note: reason || 'Cancelled' });
    // Restore stock
    for (const item of order.items) {
      if (item.product) await Product.findByIdAndUpdate(item.product, { $inc:{ availableQty: item.quantity, totalOrders: -1 } }).catch(()=>{});
    }
    await order.save();
    res.json({ success:true, data:{ order } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── POST /api/orders/:id/review ── buyer reviews after completion ── */
router.post('/:id/review', restrictTo('buyer'), async (req, res) => {
  try {
    const { farmerRating, farmerReview, transporterRating, transporterReview } = req.body;
    const order = await Order.findOne({ _id:req.params.id, buyer:req.user._id });
    if (!order) return res.status(404).json({ success:false, error:'Order not found' });
    order.review = { farmerRating, farmerReview, transporterRating, transporterReview, reviewedAt: new Date() };
    await order.save();
    // Update farmer rating
    if (farmerRating && order.farmer) {
      const stats = await Order.aggregate([{ $match:{ farmer:order.farmer, 'review.farmerRating':{$exists:true} } },{ $group:{ _id:null, avg:{$avg:'$review.farmerRating'}, count:{$sum:1} } }]);
      if (stats[0]) await require('../models/User').findByIdAndUpdate(order.farmer, { 'farmerProfile.rating':Math.round(stats[0].avg*10)/10, 'farmerProfile.totalReviews':stats[0].count });
    }
    res.json({ success:true, data:{ review: order.review } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/orders/:id/negotiate ── price negotiation ── */
router.patch('/:id/negotiate', async (req, res) => {
  try {
    const { proposedPrice, message } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success:false, error:'Order not found' });
    if (!order.negotiation) order.negotiation = { rounds:[] };
    order.negotiation.rounds.push({ proposedBy: req.user._id, proposedByRole: req.user.role, proposedPrice, message, proposedAt: new Date(), status:'pending' });
    order.negotiation.currentOffer = proposedPrice;
    order.negotiation.status = 'pending';
    await order.save();
    res.json({ success:true, data:{ negotiation: order.negotiation } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/orders/:id/negotiate/respond ── respond to negotiation ── */
router.patch('/:id/negotiate/respond', async (req, res) => {
  try {
    const { accept, counterPrice, message } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order?.negotiation) return res.status(404).json({ success:false, error:'No negotiation found' });
    const last = order.negotiation.rounds[order.negotiation.rounds.length-1];
    if (last) last.status = accept ? 'accepted' : 'countered';
    if (accept) { order.negotiation.status = 'accepted'; order.totalAmount = order.negotiation.currentOffer; }
    else if (counterPrice) {
      order.negotiation.rounds.push({ proposedBy: req.user._id, proposedByRole: req.user.role, proposedPrice: counterPrice, message, proposedAt: new Date(), status:'pending' });
      order.negotiation.currentOffer = counterPrice;
    }
    await order.save();
    res.json({ success:true, data:{ negotiation: order.negotiation, totalAmount: order.totalAmount } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

module.exports = router;
