const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const { authenticateToken } = require('../middlewares/auth');

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { type, status } = req.query;
    const q = {};
    if (type) q.type = type;
    if (status) q.status = status;
    const reports = await Report.find(q).populate('generatedBy','name email').sort({ createdAt: -1 });
    res.json({ reports, total: reports.length });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/generate', authenticateToken, async (req, res) => {
  try {
    const report = await Report.create({
      ...req.body,
      generatedBy: req.user.userId,
      status: 'generating',
    });
    // Simulate async generation
    setTimeout(async () => {
      await Report.findByIdAndUpdate(report._id, {
        status: 'ready',
        fileUrl: `/reports/${report._id}.pdf`,
        fileSize: Math.floor(Math.random() * 2000 + 500),
        pages: Math.floor(Math.random() * 20 + 4),
      });
    }, 3000);
    res.status(201).json(report);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } }, { new: true });
    if (!report) return res.status(404).json({ error: 'Not found' });
    res.json(report);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await Report.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/stats/summary', authenticateToken, async (req, res) => {
  try {
    const [total, ready, scheduled] = await Promise.all([
      Report.countDocuments(),
      Report.countDocuments({ status: 'ready' }),
      Report.countDocuments({ scheduledFrequency: { $ne: 'once' } }),
    ]);
    res.json({ total, ready, scheduled });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
