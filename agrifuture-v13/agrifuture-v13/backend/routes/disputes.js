'use strict';
const express  = require('express');
const router   = express.Router();
const Dispute  = require('../models/Dispute');
const { protect, isAdmin } = require('../middlewares/auth');

router.use(protect);

// Any authenticated user can create a dispute
router.post('/', async (req, res) => {
  const dispute = await Dispute.create({ ...req.body, raisedBy: req.user._id, status: 'open' });
  res.status(201).json({ success: true, data: { dispute } });
});

// Get own disputes
router.get('/', async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { $or: [{ raisedBy: req.user._id }, { against: req.user._id }] };
  const disputes = await Dispute.find(filter)
    .populate('raisedBy against assignedTo', 'name email role avatar')
    .populate('order', 'orderNumber').sort({ createdAt: -1 });
  res.json({ success: true, data: { disputes } });
});

router.get('/:id', async (req, res) => {
  const dispute = await Dispute.findById(req.params.id)
    .populate('raisedBy against assignedTo', 'name email role avatar')
    .populate('order', 'orderNumber totalAmount').populate('shipment', 'shipmentNumber');
  if (!dispute) return res.status(404).json({ success: false, message: 'Dispute not found.' });
  const ids = [dispute.raisedBy?._id, dispute.against?._id, dispute.assignedTo?._id].filter(Boolean).map(String);
  if (req.user.role !== 'admin' && !ids.includes(req.user._id.toString())) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }
  res.json({ success: true, data: { dispute } });
});

// Add message to dispute thread
router.post('/:id/messages', async (req, res) => {
  const dispute = await Dispute.findById(req.params.id);
  if (!dispute) return res.status(404).json({ success: false, message: 'Dispute not found.' });
  const ids = [dispute.raisedBy, dispute.against, dispute.assignedTo].filter(Boolean).map(String);
  if (req.user.role !== 'admin' && !ids.includes(req.user._id.toString())) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }
  dispute.messages.push({ sender: req.user._id, senderRole: req.user.role, message: req.body.message, attachments: req.body.attachments });
  await dispute.save();
  res.json({ success: true, data: { dispute } });
});

// Admin: assign, resolve
router.patch('/:id/assign',  isAdmin, async (req, res) => {
  const dispute = await Dispute.findByIdAndUpdate(req.params.id, { assignedTo: req.body.adminId, status: 'under_review' }, { new: true });
  res.json({ success: true, data: { dispute } });
});

router.patch('/:id/resolve', isAdmin, async (req, res) => {
  const dispute = await Dispute.findByIdAndUpdate(req.params.id, {
    status: 'resolved', resolution: req.body.resolution, resolvedAmount: req.body.resolvedAmount,
    resolvedBy: req.user._id, resolvedAt: new Date(),
  }, { new: true });
  res.json({ success: true, data: { dispute } });
});

module.exports = router;
