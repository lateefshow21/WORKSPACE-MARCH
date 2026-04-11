const express = require('express');
const router = express.Router();
const LabResult = require('../models/LabResult');

// GET all lab results
router.get('/', async (req, res) => {
  try {
    const { status, fieldId, type } = req.query;
    const filter = { farmId: req.user?._id };
    if (status) filter.status = status;
    if (fieldId) filter.fieldId = fieldId;
    if (type) filter.type = type;
    const results = await LabResult.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: results, count: results.length });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// GET single result
router.get('/:id', async (req, res) => {
  try {
    const result = await LabResult.findById(req.params.id).populate('fieldId');
    if (!result) return res.status(404).json({ success: false, error: 'Lab result not found' });
    res.json({ success: true, data: result });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// POST create lab result
router.post('/', async (req, res) => {
  try {
    const result = await LabResult.create({ ...req.body, farmId: req.user?._id });
    res.status(201).json({ success: true, data: result });
  } catch (err) { res.status(400).json({ success: false, error: err.message }); }
});

// PUT update lab result
router.put('/:id', async (req, res) => {
  try {
    const result = await LabResult.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!result) return res.status(404).json({ success: false, error: 'Lab result not found' });
    res.json({ success: true, data: result });
  } catch (err) { res.status(400).json({ success: false, error: err.message }); }
});

// DELETE lab result
router.delete('/:id', async (req, res) => {
  try {
    await LabResult.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Lab result deleted' });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// GET recommendations for a field based on recent tests
router.get('/recommendations/:fieldId', async (req, res) => {
  try {
    const recentTests = await LabResult.find({ fieldId: req.params.fieldId, status: { $in: ['completed','action_needed'] } })
      .sort({ createdAt: -1 }).limit(3);
    // Calculate averages and generate recommendations
    const recs = [];
    if (recentTests.length) {
      const avgN = recentTests.reduce((a, t) => a + (t.nitrogen || 0), 0) / recentTests.length;
      const avgPh = recentTests.reduce((a, t) => a + (t.ph || 0), 0) / recentTests.length;
      if (avgN < 25) recs.push({ nutrient: 'Nitrogen', issue: 'deficient', recommendation: 'Apply urea 45-60 kg/ha', urgency: 'high' });
      if (avgPh < 6.0) recs.push({ nutrient: 'pH', issue: 'acidic', recommendation: 'Apply dolomite lime 2-3 t/ha', urgency: 'medium' });
      if (avgPh > 7.5) recs.push({ nutrient: 'pH', issue: 'alkaline', recommendation: 'Apply elemental sulphur 500kg/ha', urgency: 'medium' });
    }
    res.json({ success: true, data: recs });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

module.exports = router;
