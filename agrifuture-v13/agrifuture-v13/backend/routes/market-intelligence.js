const express = require('express');
const router = express.Router();
const MarketIntelligence = require('../models/MarketIntelligence');
const { auth } = require('../middlewares/auth');

// GET all market intelligence records
router.get('/', auth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.commodity) filter.commodity = new RegExp(req.query.commodity, 'i');
    const records = await MarketIntelligence.find(filter).sort({ lastUpdated: -1 });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single commodity
router.get('/:id', auth, async (req, res) => {
  try {
    const record = await MarketIntelligence.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST create record
router.post('/', auth, async (req, res) => {
  try {
    const record = new MarketIntelligence({ ...req.body, farmId: req.user?.farmId });
    await record.save();
    res.status(201).json({ success: true, data: record });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PATCH update price
router.patch('/:id/price', auth, async (req, res) => {
  try {
    const { newPrice } = req.body;
    const record = await MarketIntelligence.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, error: 'Not found' });
    const priceChange = newPrice - (record.currentPrice || newPrice);
    const priceChangePct = record.currentPrice ? Math.round((priceChange / record.currentPrice) * 100 * 10) / 10 : 0;
    // Push to history
    record.priceHistory.push({ date: new Date().toISOString().slice(0, 10), price: newPrice, market: 'updated' });
    record.previousPrice = record.currentPrice;
    record.currentPrice = newPrice;
    record.priceChange = priceChange;
    record.priceChangePct = priceChangePct;
    record.lastUpdated = new Date();
    if (record.priceAlertThreshold && newPrice <= record.priceAlertThreshold) record.priceAlertTriggered = true;
    await record.save();
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PATCH full update
router.patch('/:id', auth, async (req, res) => {
  try {
    const record = await MarketIntelligence.findByIdAndUpdate(req.params.id, { ...req.body, lastUpdated: new Date() }, { new: true, runValidators: true });
    if (!record) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// GET price alerts
router.get('/alerts/triggered', auth, async (req, res) => {
  try {
    const alerts = await MarketIntelligence.find({ priceAlertTriggered: true }).select('commodity currentPrice priceAlertThreshold priceChange lastUpdated');
    res.json({ success: true, data: alerts });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE
router.delete('/:id', auth, async (req, res) => {
  try {
    await MarketIntelligence.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
