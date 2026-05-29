'use strict';
const express  = require('express');
const router   = express.Router();
const Shipment = require('../models/Shipment');
const { protect, isFarmerOrAdmin, isTransporterOrAdmin, isAdmin, restrictTo } = require('../middlewares/auth');

router.use(protect);

// ── Get shipments for current user role ───────────────────────────
router.get('/', async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  let filter = {};
  if      (req.user.role === 'farmer')      filter.farmer      = req.user._id;
  else if (req.user.role === 'buyer')       filter.buyer       = req.user._id;
  else if (req.user.role === 'transporter') filter.transporter = req.user._id;
  if (status) filter.status = status;
  const skip      = (page - 1) * limit;
  const total     = await Shipment.countDocuments(filter);
  const shipments = await Shipment.find(filter)
    .populate('order', 'orderNumber totalAmount items')
    .populate('farmer buyer transporter', 'name phone avatar')
    .sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
  res.json({ success: true, total, data: { shipments } });
});

// ── Get single shipment ───────────────────────────────────────────
router.get('/:id', async (req, res) => {
  const shipment = await Shipment.findById(req.params.id)
    .populate('order').populate('farmer buyer transporter', 'name email phone avatar');
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  const ids = [shipment.farmer?._id, shipment.buyer?._id, shipment.transporter?._id].filter(Boolean).map(String);
  if (req.user.role !== 'admin' && !ids.includes(req.user._id.toString())) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }
  res.json({ success: true, data: { shipment } });
});

// ── Farmer: create shipment request ──────────────────────────────
router.post('/', isFarmerOrAdmin, async (req, res) => {
  const shipment = await Shipment.create({ ...req.body, farmer: req.user._id, status: 'pending_assignment' });
  res.status(201).json({ success: true, data: { shipment } });
});

// ── Transporter: view available shipments to bid on ───────────────
router.get('/available/bids', isTransporterOrAdmin, async (req, res) => {
  const shipments = await Shipment.find({ status: 'quote_requested', transporter: null })
    .populate('farmer', 'name phone farmerProfile')
    .populate('order', 'orderNumber totalAmount')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: { shipments } });
});

// ── Transporter: place bid ────────────────────────────────────────
router.patch('/:id/bid', isTransporterOrAdmin, async (req, res) => {
  const shipment = await Shipment.findOneAndUpdate(
    { _id: req.params.id, status: { $in: ['pending_assignment','quote_requested'] } },
    { transporterBid: req.body.bid, transporter: req.user._id, status: 'quote_received' },
    { new: true }
  );
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not available for bidding.' });
  res.json({ success: true, data: { shipment } });
});

// ── Farmer: accept transporter bid ───────────────────────────────
router.patch('/:id/accept-bid', isFarmerOrAdmin, async (req, res) => {
  const shipment = await Shipment.findOne({ _id: req.params.id, farmer: req.user._id });
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  shipment.agreedPrice  = req.body.agreedPrice || shipment.transporterBid;
  shipment.status       = 'accepted';
  shipment.bidAcceptedAt = new Date();
  await shipment.save();
  res.json({ success: true, data: { shipment } });
});

// ── Transporter: update tracking / status ────────────────────────
router.patch('/:id/tracking', isTransporterOrAdmin, async (req, res) => {
  const shipment = await Shipment.findOne({ _id: req.params.id, transporter: req.user._id });
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  if (req.body.location) shipment.trackingUpdates.push({ ...req.body.location, timestamp: new Date() });
  if (req.body.status)   shipment.status = req.body.status;
  if (req.body.note)     shipment.transporterNotes = req.body.note;
  await shipment.save();
  res.json({ success: true, data: { shipment } });
});

// ── Transporter: upload proof of delivery ────────────────────────
router.patch('/:id/pod', isTransporterOrAdmin, async (req, res) => {
  const shipment = await Shipment.findOneAndUpdate(
    { _id: req.params.id, transporter: req.user._id },
    { proofOfDelivery: { ...req.body, receivedAt: new Date() }, status: 'delivered' },
    { new: true }
  );
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  res.json({ success: true, data: { shipment } });
});

// ── Buyer: confirm delivery ───────────────────────────────────────
router.patch('/:id/confirm-delivery', async (req, res) => {
  if (req.user.role !== 'buyer' && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Only buyers can confirm delivery.' });
  }
  const shipment = await Shipment.findOneAndUpdate(
    { _id: req.params.id, buyer: req.user._id },
    { status: 'confirmed', rating: req.body.rating, review: req.body.review },
    { new: true }
  );
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
  res.json({ success: true, data: { shipment } });
});

module.exports = router;
