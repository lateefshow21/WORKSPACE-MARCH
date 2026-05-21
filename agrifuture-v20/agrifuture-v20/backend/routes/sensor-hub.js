const express = require('express');
const router = express.Router();
const Sensor = require('../models/Sensor');

// GET all sensors for farm
router.get('/', async (req, res) => {
  try {
    const { status, fieldId, type } = req.query;
    const filter = { farmId: req.user?._id };
    if (status) filter.status = status;
    if (fieldId) filter.fieldId = fieldId;
    if (type) filter.type = type;
    const sensors = await Sensor.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: sensors, count: sensors.length });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// GET single sensor with latest readings
router.get('/:id', async (req, res) => {
  try {
    const sensor = await Sensor.findById(req.params.id);
    if (!sensor) return res.status(404).json({ success: false, error: 'Sensor not found' });
    res.json({ success: true, data: sensor });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// POST register new sensor
router.post('/', async (req, res) => {
  try {
    const sensor = await Sensor.create({ ...req.body, farmId: req.user?._id, status: 'online' });
    res.status(201).json({ success: true, data: sensor });
  } catch (err) { res.status(400).json({ success: false, error: err.message }); }
});

// PUT update sensor
router.put('/:id', async (req, res) => {
  try {
    const sensor = await Sensor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!sensor) return res.status(404).json({ success: false, error: 'Sensor not found' });
    res.json({ success: true, data: sensor });
  } catch (err) { res.status(400).json({ success: false, error: err.message }); }
});

// PATCH update sensor reading (called by IoT devices)
router.patch('/:id/reading', async (req, res) => {
  try {
    const { value, batteryLevel } = req.body;
    const updates = { currentValue: value, lastReading: new Date(), status: 'online' };
    if (batteryLevel !== undefined) {
      updates.batteryLevel = batteryLevel;
      if (batteryLevel < 20) updates.status = 'low_battery';
    }
    const sensor = await Sensor.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!sensor) return res.status(404).json({ success: false, error: 'Sensor not found' });
    res.json({ success: true, data: sensor });
  } catch (err) { res.status(400).json({ success: false, error: err.message }); }
});

// PATCH calibrate sensor
router.patch('/:id/calibrate', async (req, res) => {
  try {
    const { referenceValue, notes } = req.body;
    const sensor = await Sensor.findById(req.params.id);
    if (!sensor) return res.status(404).json({ success: false, error: 'Sensor not found' });
    const offset = referenceValue ? (referenceValue - sensor.currentValue) : 0;
    const updated = await Sensor.findByIdAndUpdate(req.params.id, {
      calibrationOffset: offset,
      lastCalibrated: new Date(),
      status: 'online',
    }, { new: true });
    res.json({ success: true, data: updated, offset });
  } catch (err) { res.status(400).json({ success: false, error: err.message }); }
});

// DELETE sensor
router.delete('/:id', async (req, res) => {
  try {
    await Sensor.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Sensor removed' });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// GET sensor stats summary
router.get('/stats/summary', async (req, res) => {
  try {
    const sensors = await Sensor.find({ farmId: req.user?._id });
    const stats = {
      total: sensors.length,
      online: sensors.filter(s => s.status === 'online').length,
      offline: sensors.filter(s => s.status === 'offline').length,
      lowBattery: sensors.filter(s => s.batteryLevel < 20).length,
      avgBattery: sensors.length ? Math.round(sensors.reduce((a, s) => a + (s.batteryLevel || 0), 0) / sensors.length) : 0,
    };
    res.json({ success: true, data: stats });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

module.exports = router;
