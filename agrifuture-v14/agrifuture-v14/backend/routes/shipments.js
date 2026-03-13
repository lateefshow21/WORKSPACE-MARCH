'use strict';
const express  = require('express');
const router   = express.Router();
const Shipment = require('../models/Shipment');
const Order    = require('../models/Order');
const { protect, isFarmerOrAdmin, isTransporterOrAdmin, isAdmin } = require('../middlewares/auth');

router.use(protect);

// GET /api/shipments — role-based list
router.get('/', async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  let filter = {};
  const role = req.user.role;
  if      (role === 'farmer')      filter.farmer      = req.user._id;
  else if (role === 'buyer')       filter.buyer       = req.user._id;
  else if (role === 'transporter') filter.transporter = req.user._id;
  if (status) filter.status = status;
  const skip = (page - 1) * limit;
  const [total, shipments] = await Promise.all([
    Shipment.countDocuments(filter),
    Shipment.find(filter)
      .populate('order', 'orderNumber totalAmount items')
      .populate('farmer buyer transporter', 'name phone avatar farmerProfile buyerProfile transporterProfile')
      .sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
  ]);
  res.json({ success: true, total, data: { shipments } });
});

// GET /api/shipments/available — transporter sees open bids
router.get('/available/jobs', isTransporterOrAdmin, async (req, res) => {
  const { state, maxWeight, cold } = req.query;
  const filter = { status: { $in: ['quote_requested','pending_assignment'] } };
  if (cold === 'true') filter['cargo.requiresCold'] = true;
  if (state) filter['pickupAddress.state'] = state;
  const shipments = await Shipment.find(filter)
    .populate('farmer', 'name phone farmerProfile')
    .populate('order', 'orderNumber totalAmount')
    .sort({ createdAt: -1 })
    .limit(50);
  // Exclude shipments the transporter already bid on
  const available = shipments.filter(s => !s.bids?.some(b => b.transporter?.toString() === req.user._id.toString()));
  res.json({ success: true, data: { shipments: available, count: available.length } });
});

// GET /api/shipments/:id — single shipment
router.get('/:id', async (req, res) => {
  const shipment = await Shipment.findById(req.params.id)
    .populate('order').populate('farmer buyer transporter', 'name email phone avatar farmerProfile buyerProfile transporterProfile')
    .populate('bids.transporter', 'name phone transporterProfile avatar');
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  const ids = [shipment.farmer?._id, shipment.buyer?._id, shipment.transporter?._id].filter(Boolean).map(String);
  if (req.user.role !== 'admin' && !ids.includes(req.user._id.toString())) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }
  res.json({ success: true, data: { shipment } });
});

// POST /api/shipments — farmer creates
router.post('/', isFarmerOrAdmin, async (req, res) => {
  const order = await Order.findOne({ _id: req.body.order, farmer: req.user._id });
  if (!order) return res.status(404).json({ success: false, message: 'Order not found or not yours.' });
  const shipment = await Shipment.create({
    ...req.body,
    farmer: req.user._id,
    buyer:  order.buyer,
    status: 'quote_requested',
  });
  await Order.findByIdAndUpdate(order._id, { status: 'preparing' });
  res.status(201).json({ success: true, data: { shipment } });
});

// POST /api/shipments/:id/bid — transporter places bid
router.post('/:id/bid', isTransporterOrAdmin, async (req, res) => {
  const { amount, vehicleType, vehiclePlate, estimatedDays, notes } = req.body;
  const shipment = await Shipment.findOne({ _id: req.params.id, status: { $in: ['quote_requested','pending_assignment'] } });
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not available for bidding.' });
  // Check for existing bid
  const existingBid = shipment.bids?.find(b => b.transporter?.toString() === req.user._id.toString());
  if (existingBid) {
    existingBid.amount = amount; existingBid.vehicleType = vehicleType; existingBid.estimatedDays = estimatedDays; existingBid.notes = notes;
  } else {
    shipment.bids = shipment.bids || [];
    shipment.bids.push({ transporter: req.user._id, amount, vehicleType, vehiclePlate, estimatedDays, notes });
  }
  if (shipment.status === 'pending_assignment') shipment.status = 'quote_received';
  await shipment.save();
  const populated = await Shipment.findById(shipment._id).populate('bids.transporter','name phone transporterProfile avatar');
  res.json({ success: true, data: { shipment: populated } });
});

// PATCH /api/shipments/:id/accept-bid — farmer accepts a bid
router.patch('/:id/accept-bid', isFarmerOrAdmin, async (req, res) => {
  const { bidId } = req.body;
  const shipment = await Shipment.findOne({ _id: req.params.id, farmer: req.user._id });
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  const bid = shipment.bids?.id(bidId);
  if (!bid) return res.status(404).json({ success: false, message: 'Bid not found.' });

  // Mark bid as accepted, others as rejected
  shipment.bids.forEach(b => { b.status = b._id.toString() === bidId ? 'accepted' : 'rejected'; });
  shipment.acceptedBid       = bid._id;
  shipment.transporter       = bid.transporter;
  shipment.agreedPrice       = bid.amount;
  shipment.platformFee       = Math.round(bid.amount * 0.08);
  shipment.netTransporterPay = bid.amount - Math.round(bid.amount * 0.08);
  shipment.vehicleType       = bid.vehicleType;
  shipment.vehiclePlate      = bid.vehiclePlate;
  shipment.status            = 'accepted';
  shipment.bidAcceptedAt     = new Date();
  await shipment.save();

  const populated = await Shipment.findById(shipment._id)
    .populate('farmer buyer transporter', 'name phone email')
    .populate('bids.transporter', 'name phone');
  res.json({ success: true, data: { shipment: populated } });
});

// PATCH /api/shipments/:id/tracking — transporter updates location/status
router.patch('/:id/tracking', isTransporterOrAdmin, async (req, res) => {
  const shipment = await Shipment.findOne({ _id: req.params.id, transporter: req.user._id });
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  if (req.body.location) {
    shipment.trackingUpdates.push({ ...req.body.location, timestamp: new Date() });
    shipment.currentLocation = { ...req.body.location, updatedAt: new Date() };
  }
  if (req.body.status) {
    const allowed = { accepted:['awaiting_pickup'], awaiting_pickup:['picked_up'], picked_up:['in_transit'], in_transit:['arrived'], arrived:['delivered'] };
    if (!allowed[shipment.status]?.includes(req.body.status) && req.user.role !== 'admin') {
      return res.status(400).json({ success: false, message: `Cannot transition from ${shipment.status} to ${req.body.status}` });
    }
    if (req.body.status === 'picked_up') shipment.actualPickupDate = new Date();
    if (req.body.status === 'delivered') shipment.actualDeliveryDate = new Date();
    shipment.status = req.body.status;
  }
  if (req.body.driverName)  shipment.driverName  = req.body.driverName;
  if (req.body.driverPhone) shipment.driverPhone = req.body.driverPhone;
  if (req.body.note)        shipment.transporterNotes = req.body.note;
  await shipment.save();
  res.json({ success: true, data: { shipment } });
});

// PATCH /api/shipments/:id/pod — transporter uploads POD
router.patch('/:id/pod', isTransporterOrAdmin, async (req, res) => {
  const shipment = await Shipment.findOneAndUpdate(
    { _id: req.params.id, transporter: req.user._id },
    { proofOfDelivery: { ...req.body, receivedAt: new Date() }, status: 'delivered', actualDeliveryDate: new Date() },
    { new: true }
  );
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  res.json({ success: true, data: { shipment } });
});

// PATCH /api/shipments/:id/confirm-delivery — buyer confirms
router.patch('/:id/confirm-delivery', async (req, res) => {
  if (!['buyer','admin'].includes(req.user.role)) return res.status(403).json({ success: false, message: 'Buyers only.' });
  const shipment = await Shipment.findOne({ _id: req.params.id, buyer: req.user._id });
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  shipment.status       = 'confirmed';
  shipment.buyerRating  = req.body.rating;
  shipment.buyerReview  = req.body.review;
  shipment.closedAt     = new Date();
  await shipment.save();
  // Update order status too
  if (shipment.order) await Order.findByIdAndUpdate(shipment.order, { status: 'completed', actualDeliveryDate: new Date() });
  res.json({ success: true, data: { shipment } });
});

// PATCH /api/shipments/:id/cancel — farmer/admin cancels
router.patch('/:id/cancel', isFarmerOrAdmin, async (req, res) => {
  const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, farmer: req.user._id };
  const shipment = await Shipment.findOneAndUpdate(filter, { status: 'cancelled', adminNotes: req.body.reason }, { new: true });
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  res.json({ success: true, data: { shipment } });
});

// GET /api/shipments/stats/transporter — transporter earnings stats
router.get('/stats/transporter', isTransporterOrAdmin, async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { transporter: req.user._id };
  const [completed, active, earnings] = await Promise.all([
    Shipment.countDocuments({ ...filter, status: { $in: ['confirmed','delivered'] } }),
    Shipment.countDocuments({ ...filter, status: { $in: ['accepted','awaiting_pickup','picked_up','in_transit','arrived'] } }),
    Shipment.aggregate([
      { $match: { ...filter, status: { $in: ['confirmed','delivered'] } } },
      { $group: { _id: null, total: { $sum: '$netTransporterPay' }, count: { $sum: 1 }, avgJob: { $avg: '$netTransporterPay' } } }
    ]),
  ]);
  res.json({ success: true, data: { completed, active, totalEarned: earnings[0]?.total || 0, avgJobValue: earnings[0]?.avgJob || 0 } });
});

module.exports = router;
