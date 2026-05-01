const express = require('express');
const router = express.Router();
const TraceabilityRecord = require('../models/TraceabilityRecord');
const { auth } = require('../middlewares/auth');
const { v4: uuidv4 } = require('uuid');

// GET all records
router.get('/', auth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.product) filter.product = new RegExp(req.query.product, 'i');
    if (req.query.status) filter.status = req.query.status;
    if (req.query.fieldId) filter.fieldId = req.query.fieldId;
    const records = await TraceabilityRecord.find(filter).sort({ createdAt: -1 }).limit(500);
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET by batch ID or QR code
router.get('/scan/:code', async (req, res) => {
  try {
    const record = await TraceabilityRecord.findOne({
      $or: [{ batchId: req.params.code }, { qrCode: req.params.code }, { barcode: req.params.code }]
    });
    if (!record) return res.status(404).json({ success: false, error: 'Batch not found' });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single record
router.get('/:id', auth, async (req, res) => {
  try {
    const record = await TraceabilityRecord.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST create record (generates batch ID)
router.post('/', auth, async (req, res) => {
  try {
    const batchId = req.body.batchId || `BATCH-${Date.now().toString(36).toUpperCase()}-${uuidv4().slice(0, 6).toUpperCase()}`;
    const qrCode = `https://trace.agrifuture.io/scan/${batchId}`;
    const record = new TraceabilityRecord({
      ...req.body,
      batchId,
      qrCode,
      farmId: req.user?.farmId,
      events: [{
        eventType: 'harvested',
        date: req.body.harvestDate || new Date().toISOString().slice(0, 10),
        location: req.body.fieldName || 'Farm',
        actor: req.user?.name || 'Farm Manager',
        notes: 'Initial harvest record created',
      }, ...(req.body.events || [])],
    });
    await record.save();
    res.status(201).json({ success: true, data: record });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PATCH add supply chain event
router.post('/:id/event', auth, async (req, res) => {
  try {
    const record = await TraceabilityRecord.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, error: 'Not found' });
    record.events.push({ ...req.body, date: req.body.date || new Date().toISOString().slice(0, 10) });
    if (req.body.eventType === 'sold') record.status = 'sold';
    await record.save();
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST recall batch
router.post('/:id/recall', auth, async (req, res) => {
  try {
    const record = await TraceabilityRecord.findByIdAndUpdate(req.params.id, {
      status: 'recalled',
      recallReason: req.body.reason,
      $push: { events: { eventType: 'recalled', date: new Date().toISOString().slice(0, 10), actor: req.user?.name, notes: req.body.reason } }
    }, { new: true });
    if (!record) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: record, message: 'Batch recalled successfully' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PATCH update record
router.patch('/:id', auth, async (req, res) => {
  try {
    const record = await TraceabilityRecord.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!record) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// DELETE
router.delete('/:id', auth, async (req, res) => {
  try {
    await TraceabilityRecord.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
