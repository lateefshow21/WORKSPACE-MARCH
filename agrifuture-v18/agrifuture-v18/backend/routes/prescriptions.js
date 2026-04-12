const express = require('express');
const router = express.Router();
const Prescription = require('../models/Prescription');
const { authenticateToken } = require('../middlewares/auth');

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { fieldId, status, type } = req.query;
    const q = {};
    if (fieldId) q.fieldId = fieldId;
    if (status) q.status = status;
    if (type) q.type = type;
    const prescriptions = await Prescription.find(q)
      .populate('fieldId','name code')
      .populate('labTestId','type date')
      .sort({ createdAt: -1 });
    res.json({ prescriptions, total: prescriptions.length });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const prx = await Prescription.create(req.body);
    res.status(201).json(prx);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const prx = await Prescription.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!prx) return res.status(404).json({ error: 'Not found' });
    res.json(prx);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.patch('/:id/approve', authenticateToken, async (req, res) => {
  try {
    const prx = await Prescription.findByIdAndUpdate(req.params.id,
      { status: 'approved', approvedBy: req.user.userId, approvedAt: new Date() }, { new: true });
    if (!prx) return res.status(404).json({ error: 'Not found' });
    res.json(prx);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.post('/:id/apply', authenticateToken, async (req, res) => {
  try {
    const prx = await Prescription.findByIdAndUpdate(req.params.id,
      { $push: { applicationLogs: { ...req.body, appliedDate: new Date() } }, status: 'partially_applied' }, { new: true });
    if (!prx) return res.status(404).json({ error: 'Not found' });
    res.json(prx);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await Prescription.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
