const express = require('express');
const router = express.Router();
const CarbonCredit = require('../models/CarbonCredit');
const { auth } = require('../middlewares/auth');

// GET all carbon records
router.get('/', auth, async (req, res) => {
  try {
    const records = await CarbonCredit.find().sort({ createdAt: -1 });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single record
router.get('/:id', auth, async (req, res) => {
  try {
    const record = await CarbonCredit.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST create record
router.post('/', auth, async (req, res) => {
  try {
    const body = req.body;
    // Auto-calculate derived fields
    body.totalEmissions = (body.emissionsLand || 0) + (body.emissionsLivestock || 0) + (body.emissionsFertilizer || 0) + (body.emissionsFuel || 0) + (body.emissionsElectricity || 0) + (body.emissionsTransport || 0);
    body.totalSequestration = (body.sequestrationSoil || 0) + (body.sequestrationTrees || 0) + (body.sequestrationCropResidues || 0) + (body.sequestrationBiochar || 0);
    body.netEmissions = body.totalEmissions - body.totalSequestration;
    body.creditsEarned = body.netEmissions < 0 ? Math.abs(body.netEmissions) : 0;
    body.creditsAvailable = body.creditsEarned - (body.creditsRetired || 0);
    body.totalValue = body.creditsAvailable * (body.pricePerCredit || 15);
    const record = new CarbonCredit({ ...body, farmId: req.user?.farmId });
    await record.save();
    res.status(201).json({ success: true, data: record });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PATCH update record
router.patch('/:id', auth, async (req, res) => {
  try {
    const record = await CarbonCredit.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!record) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST retire credits
router.post('/:id/retire', auth, async (req, res) => {
  try {
    const { amount, reason } = req.body;
    const record = await CarbonCredit.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, error: 'Not found' });
    if (amount > record.creditsAvailable) return res.status(400).json({ success: false, error: 'Insufficient credits' });
    record.creditsRetired = (record.creditsRetired || 0) + amount;
    record.creditsAvailable = record.creditsEarned - record.creditsRetired;
    record.certificationStatus = 'retired';
    if (reason) record.notes = (record.notes || '') + ` | Retired ${amount} credits: ${reason}`;
    await record.save();
    res.json({ success: true, data: record, message: `${amount} credits retired successfully` });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// GET portfolio summary
router.get('/summary/portfolio', auth, async (req, res) => {
  try {
    const records = await CarbonCredit.find();
    const totalCreditsEarned = records.reduce((s, r) => s + (r.creditsEarned || 0), 0);
    const totalCreditsAvailable = records.reduce((s, r) => s + (r.creditsAvailable || 0), 0);
    const totalValue = records.reduce((s, r) => s + (r.totalValue || 0), 0);
    const totalEmissions = records.reduce((s, r) => s + (r.totalEmissions || 0), 0);
    const totalSequestration = records.reduce((s, r) => s + (r.totalSequestration || 0), 0);
    res.json({ success: true, data: { totalCreditsEarned, totalCreditsAvailable, totalValue, totalEmissions, totalSequestration, recordCount: records.length } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE
router.delete('/:id', auth, async (req, res) => {
  try {
    await CarbonCredit.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
