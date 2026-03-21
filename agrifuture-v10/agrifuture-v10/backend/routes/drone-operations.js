const express = require('express');
const router = express.Router();
const DroneOperation = require('../models/DroneOperation');
const { auth } = require('../middlewares/auth');

// GET all drone operations
router.get('/', auth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.fieldId) filter.fieldId = req.query.fieldId;
    if (req.query.operationType) filter.operationType = req.query.operationType;
    const ops = await DroneOperation.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json({ success: true, data: ops });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single drone operation
router.get('/:id', auth, async (req, res) => {
  try {
    const op = await DroneOperation.findById(req.params.id);
    if (!op) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: op });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST create drone operation
router.post('/', auth, async (req, res) => {
  try {
    const op = new DroneOperation({ ...req.body, farmId: req.user?.farmId });
    await op.save();
    res.status(201).json({ success: true, data: op });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PATCH update operation
router.patch('/:id', auth, async (req, res) => {
  try {
    const op = await DroneOperation.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!op) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: op });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST launch operation (change status to in_flight)
router.post('/:id/launch', auth, async (req, res) => {
  try {
    const op = await DroneOperation.findByIdAndUpdate(req.params.id, {
      status: 'in_flight',
      startTime: new Date(),
      batteryStart: req.body.batteryStart || 100,
    }, { new: true });
    if (!op) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: op, message: 'Drone operation launched' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST complete operation
router.post('/:id/complete', auth, async (req, res) => {
  try {
    const duration = req.body.flightDuration;
    const op = await DroneOperation.findByIdAndUpdate(req.params.id, {
      status: 'completed',
      endTime: new Date(),
      flightDuration: duration,
      batteryEnd: req.body.batteryEnd,
      coverage: req.body.coverage || 100,
      areaSprayed: req.body.areaSprayed,
      findings: req.body.findings,
      recommendations: req.body.recommendations || [],
    }, { new: true });
    if (!op) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: op, message: 'Operation completed' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// GET stats summary
router.get('/stats/summary', auth, async (req, res) => {
  try {
    const [total, completed, inFlight, planned] = await Promise.all([
      DroneOperation.countDocuments(),
      DroneOperation.countDocuments({ status: 'completed' }),
      DroneOperation.countDocuments({ status: 'in_flight' }),
      DroneOperation.countDocuments({ status: 'planned' }),
    ]);
    const completedOps = await DroneOperation.find({ status: 'completed' }).select('flightDuration areaSprayed coverage');
    const totalHours = completedOps.reduce((s, o) => s + (o.flightDuration || 0), 0) / 60;
    const totalArea = completedOps.reduce((s, o) => s + (o.areaSprayed || 0), 0);
    res.json({ success: true, data: { total, completed, inFlight, planned, totalHours: Math.round(totalHours * 10) / 10, totalArea: Math.round(totalArea) } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE
router.delete('/:id', auth, async (req, res) => {
  try {
    await DroneOperation.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
