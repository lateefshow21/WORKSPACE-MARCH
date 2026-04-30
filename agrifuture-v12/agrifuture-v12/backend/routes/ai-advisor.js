const express = require('express');
const router = express.Router();
const AIInsight = require('../models/AIInsight');

// GET all insights for farm
router.get('/', async (req, res) => {
  try {
    const insights = await AIInsight.find({ farmId: req.user?._id, dismissed: false })
      .sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: insights });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// POST generate AI insight (triggered by system or user)
router.post('/generate', async (req, res) => {
  try {
    const insight = await AIInsight.create({ ...req.body, farmId: req.user?._id });
    res.status(201).json({ success: true, data: insight });
  } catch (err) { res.status(400).json({ success: false, error: err.message }); }
});

// PATCH dismiss insight
router.patch('/:id/dismiss', async (req, res) => {
  try {
    const insight = await AIInsight.findByIdAndUpdate(req.params.id, { dismissed: true }, { new: true });
    if (!insight) return res.status(404).json({ success: false, error: 'Insight not found' });
    res.json({ success: true, data: insight });
  } catch (err) { res.status(400).json({ success: false, error: err.message }); }
});

// PATCH acknowledge insight
router.patch('/:id/acknowledge', async (req, res) => {
  try {
    const insight = await AIInsight.findByIdAndUpdate(req.params.id, { acknowledged: true }, { new: true });
    if (!insight) return res.status(404).json({ success: false, error: 'Insight not found' });
    res.json({ success: true, data: insight });
  } catch (err) { res.status(400).json({ success: false, error: err.message }); }
});

// POST chat with AI (proxy endpoint — connects to AI service)
router.post('/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) return res.status(400).json({ success: false, error: 'Message required' });
    // In production: forward to OpenAI/Anthropic with farm context injected
    // For demo: return structured mock response
    const response = `I've analyzed your farm data regarding: "${message}". Based on current field conditions, weather patterns, and market data, here are my recommendations...`;
    res.json({ success: true, data: { response, sources: ['Field sensors', 'Weather API', 'Market data'] } });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

module.exports = router;
