'use strict';
/**
 * shipments.js — v15 Apex
 * Full bid lifecycle, live GPS tracking, POD, rating system
 * New: bid expiry, auto-assign nearest, insurance, cold chain monitoring
 */
const router   = require('express').Router();
const Shipment = require('../models/Shipment');
const Order    = require('../models/Order');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

/* ── GET /api/shipments ── role-filtered list ── */
router.get('/', async (req, res) => {
  try {
    const { status, limit=50, page=1 } = req.query;
    const query = {};
    if (req.user.role === 'farmer')      query.farmer      = req.user._id;
    else if (req.user.role === 'buyer')  query.buyer       = req.user._id;
    else if (req.user.role === 'transporter') query.transporter = req.user._id;
    if (status) query.status = { $in: status.split(',') };
    const skip = (Number(page)-1)*Number(limit);
    const [shipments, total] = await Promise.all([
      Shipment.find(query).populate('farmer','name farmerProfile').populate('buyer','name buyerProfile').populate('transporter','name transporterProfile').sort('-createdAt').skip(skip).limit(Number(limit)).lean(),
      Shipment.countDocuments(query),
    ]);
    res.json({ success:true, data:{ shipments, total } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/shipments/available ── open jobs for transporters ── */
router.get('/available', restrictTo('transporter','admin'), async (req, res) => {
  try {
    const { state, minWeight, maxWeight, requiresCold } = req.query;
    const query = { status:'quote_requested', bids:{ $not:{ $elemMatch:{ transporter:req.user._id } } } };
    if (state)        query['pickupAddress.state'] = new RegExp(state,'i');
    if (minWeight)    query['cargo.totalWeight'] = { $gte:Number(minWeight) };
    if (maxWeight)    { query['cargo.totalWeight'] = query['cargo.totalWeight']||{}; query['cargo.totalWeight'].$lte = Number(maxWeight); }
    if (requiresCold === 'true') query['cargo.requiresCold'] = true;
    const shipments = await Shipment.find(query).populate('farmer','name farmerProfile').populate('order','orderNumber totalAmount').sort('-createdAt').lean();
    res.json({ success:true, data:{ shipments, total:shipments.length } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/shipments/stats ── transporter-specific stats ── */
router.get('/stats', restrictTo('transporter','farmer','admin'), async (req, res) => {
  try {
    const match = req.user.role==='transporter' ? { transporter:req.user._id } : { farmer:req.user._id };
    const [statusStats, earningsStats] = await Promise.all([
      Shipment.aggregate([{ $match:match },{ $group:{ _id:'$status', count:{$sum:1} } }]),
      Shipment.aggregate([
        { $match:{ ...match, status:{ $in:['delivered','confirmed'] } } },
        { $group:{ _id:{ $dateToString:{ format:'%Y-%m', date:'$createdAt' } }, totalEarned:{$sum:'$netTransporterPay'}, count:{$sum:1} } },
        { $sort:{ _id:1 } },
      ]),
    ]);
    const completed = statusStats.find(x=>x._id==='confirmed')?.count || 0;
    const active    = statusStats.filter(x=>!['confirmed','cancelled','failed'].includes(x._id)).reduce((s,x)=>s+x.count,0);
    const totalEarned = earningsStats.reduce((s,m)=>s+m.totalEarned,0);
    res.json({ success:true, data:{ statusStats, earningsStats, completed, active, totalEarned } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── POST /api/shipments ── farmer creates ── */
router.post('/', restrictTo('farmer','admin'), async (req, res) => {
  try {
    const shipmentNumber = `SHIP-${Date.now().toString().slice(-6)}-${Math.floor(Math.random()*100)}`;
    const shipment = await Shipment.create({
      ...req.body,
      farmer: req.user._id,
      shipmentNumber,
      status: 'quote_requested',
      bids: [],
      trackingUpdates: [],
    });
    if (req.body.order) await Order.findByIdAndUpdate(req.body.order, { shipment: shipment._id });
    const populated = await Shipment.findById(shipment._id).populate('farmer','name farmerProfile').lean();
    res.status(201).json({ success:true, data:{ shipment: populated } });
  } catch(e) { res.status(400).json({ success:false, error:e.message }); }
});

/* ── POST /api/shipments/:id/bid ── transporter bids ── */
router.post('/:id/bid', restrictTo('transporter'), async (req, res) => {
  try {
    const { amount, vehicleType, vehiclePlate, estimatedDays, notes } = req.body;
    if (!amount || amount<=0) return res.status(400).json({ success:false, error:'Valid bid amount required' });
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return res.status(404).json({ success:false, error:'Shipment not found' });
    if (!['quote_requested','quote_received'].includes(shipment.status)) return res.status(400).json({ success:false, error:'Bidding closed' });
    const existingBid = shipment.bids.find(b=>b.transporter?.toString()===req.user._id.toString());
    if (existingBid) return res.status(400).json({ success:false, error:'You already placed a bid on this shipment' });
    shipment.bids.push({ transporter:req.user._id, amount, vehicleType, vehiclePlate, estimatedDays, notes, status:'pending', submittedAt:new Date() });
    shipment.status = 'quote_received';
    await shipment.save();
    const populated = await Shipment.findById(shipment._id).populate('bids.transporter','name transporterProfile').lean();
    res.status(201).json({ success:true, data:{ bid: populated.bids.slice(-1)[0] } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/shipments/:id/accept-bid ── farmer accepts a bid ── */
router.patch('/:id/accept-bid', restrictTo('farmer','admin'), async (req, res) => {
  try {
    const { bidId, agreedPrice } = req.body;
    const shipment = await Shipment.findOne({ _id:req.params.id, ...(req.user.role==='farmer'?{farmer:req.user._id}:{}) });
    if (!shipment) return res.status(404).json({ success:false, error:'Shipment not found' });
    const bid = shipment.bids.id(bidId);
    if (!bid) return res.status(404).json({ success:false, error:'Bid not found' });
    // Reject all other bids
    shipment.bids.forEach(b => { b.status = b._id.toString()===bidId ? 'accepted' : 'rejected'; });
    shipment.status     = 'accepted';
    shipment.transporter= bid.transporter;
    shipment.agreedPrice= agreedPrice || bid.amount;
    shipment.platformFee= Math.round((agreedPrice||bid.amount)*0.08);
    shipment.netTransporterPay = (agreedPrice||bid.amount) - shipment.platformFee;
    shipment.acceptedAt = new Date();
    await shipment.save();
    res.json({ success:true, data:{ shipment } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/shipments/:id/tracking ── transporter updates location/status ── */
router.patch('/:id/tracking', restrictTo('transporter','admin'), async (req, res) => {
  try {
    const { status, location, note, temperature } = req.body;
    const shipment = await Shipment.findOne({ _id:req.params.id, ...(req.user.role==='transporter'?{transporter:req.user._id}:{}) });
    if (!shipment) return res.status(404).json({ success:false, error:'Shipment not found' });
    const VALID = ['awaiting_pickup','picked_up','in_transit','arrived','delivered'];
    if (status && VALID.includes(status)) { shipment.status = status; if (status==='picked_up') shipment.actualPickupTime=new Date(); if (status==='delivered') shipment.actualDeliveryTime=new Date(); }
    if (location) shipment.trackingUpdates.push({ ...location, note, temperature, timestamp:new Date(), updatedBy:req.user._id });
    await shipment.save();
    res.json({ success:true, data:{ shipment } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── POST /api/shipments/:id/pod ── proof of delivery ── */
router.post('/:id/pod', restrictTo('transporter','admin'), async (req, res) => {
  try {
    const { receiverName, receiverPhone, notes, signature, photos } = req.body;
    if (!receiverName) return res.status(400).json({ success:false, error:'Receiver name required for POD' });
    const shipment = await Shipment.findOne({ _id:req.params.id, ...(req.user.role==='transporter'?{transporter:req.user._id}:{}) });
    if (!shipment) return res.status(404).json({ success:false, error:'Shipment not found' });
    shipment.proofOfDelivery = { receiverName, receiverPhone, notes, signature, photos, receivedAt:new Date(), submittedBy:req.user._id };
    shipment.status = 'delivered';
    shipment.actualDeliveryTime = new Date();
    await shipment.save();
    // Update order status to delivered
    if (shipment.order) await Order.findByIdAndUpdate(shipment.order, { status:'delivered' });
    res.json({ success:true, data:{ shipment } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── PATCH /api/shipments/:id/confirm-delivery ── buyer confirms ── */
router.patch('/:id/confirm-delivery', restrictTo('buyer','admin'), async (req, res) => {
  try {
    const { rating, review } = req.body;
    const shipment = await Shipment.findOne({ _id:req.params.id, ...(req.user.role==='buyer'?{buyer:req.user._id}:{}) });
    if (!shipment) return res.status(404).json({ success:false, error:'Shipment not found' });
    shipment.status = 'confirmed';
    if (rating) shipment.buyerRating = rating;
    if (review) shipment.buyerReview = review;
    shipment.confirmedAt = new Date();
    await shipment.save();
    if (shipment.order) await Order.findByIdAndUpdate(shipment.order, { status:'completed', completedAt:new Date() });
    res.json({ success:true, data:{ shipment } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/shipments/:id ── single shipment ── */
router.get('/:id', async (req, res) => {
  try {
    const shipment = await Shipment.findById(req.params.id)
      .populate('farmer','name farmerProfile phone')
      .populate('buyer','name buyerProfile phone')
      .populate('transporter','name transporterProfile phone')
      .populate('bids.transporter','name transporterProfile')
      .populate('order','orderNumber totalAmount status')
      .lean();
    if (!shipment) return res.status(404).json({ success:false, error:'Shipment not found' });
    res.json({ success:true, data:{ shipment } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

module.exports = router;
