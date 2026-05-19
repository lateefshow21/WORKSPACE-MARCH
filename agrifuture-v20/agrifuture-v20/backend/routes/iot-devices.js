const express = require('express');
const router = express.Router();
const IoTDevice = require('../models/IoTDevice');
const { authenticateToken } = require('../middlewares/auth');

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { type, status, fieldId } = req.query;
    const q = {};
    if (type) q.type = type;
    if (status) q.status = status;
    if (fieldId) q.fieldId = fieldId;
    const devices = await IoTDevice.find(q).populate('fieldId', 'name code').sort({ createdAt: -1 });
    res.json({ devices, total: devices.length });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    if (!req.body.deviceId) req.body.deviceId = 'DEV-' + Date.now().toString(36).toUpperCase();
    const device = await IoTDevice.create(req.body);
    res.status(201).json(device);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const device = await IoTDevice.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!device) return res.status(404).json({ error: 'Device not found' });
    res.json(device);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.patch('/:id/heartbeat', authenticateToken, async (req, res) => {
  try {
    const device = await IoTDevice.findByIdAndUpdate(req.params.id,
      { lastSeen: new Date(), status: 'online', batteryLevel: req.body.battery, lastReading: req.body.reading },
      { new: true });
    res.json(device);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await IoTDevice.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/stats/summary', authenticateToken, async (req, res) => {
  try {
    const [total, online, offline, fault] = await Promise.all([
      IoTDevice.countDocuments({ isActive: true }),
      IoTDevice.countDocuments({ status: 'online' }),
      IoTDevice.countDocuments({ status: 'offline' }),
      IoTDevice.countDocuments({ status: 'fault' }),
    ]);
    res.json({ total, online, offline, fault });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
