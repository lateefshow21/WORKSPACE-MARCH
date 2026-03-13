const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');

// GET all sensors for a farm
router.get('/', auth, async (req, res) => {
  try {
    const { fieldId, type, status } = req.query;
    const sensors = mockSensors.filter(s => {
      if (fieldId && s.fieldId !== fieldId) return false;
      if (type && s.type !== type) return false;
      if (status && s.status !== status) return false;
      return true;
    });
    res.json({ success: true, data: sensors, count: sensors.length });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET sensor readings (time series)
router.get('/:id/readings', auth, async (req, res) => {
  try {
    const { hours = 24, interval = 'hourly' } = req.query;
    const readings = Array.from({length: parseInt(hours)}, (_, i) => ({
      timestamp: new Date(Date.now() - i * 3600000).toISOString(),
      value: 60 + Math.round(Math.sin(i / 4) * 15) + Math.round(Math.random() * 8),
      unit: '%', quality: 'good'
    })).reverse();
    res.json({ success: true, data: readings, sensorId: req.params.id });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST register new sensor
router.post('/', auth, async (req, res) => {
  try {
    const sensor = { ...req.body, _id: Date.now().toString(), farm: req.user.farm, status: 'online', lastReading: new Date(), registeredAt: new Date() };
    res.status(201).json({ success: true, data: sensor });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// PUT calibrate sensor
router.put('/:id/calibrate', auth, async (req, res) => {
  try {
    res.json({ success: true, message: 'Sensor calibrated successfully.', calibratedAt: new Date() });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// DELETE deregister sensor
router.delete('/:id', auth, async (req, res) => {
  try {
    res.json({ success: true, message: 'Sensor deregistered.' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

const mockSensors = [
  { _id:'s1', name:'Soil Moisture FX-1', type:'soil_moisture', fieldId:'1', location:'Field X NE corner', status:'online', battery:87, lastReading:new Date(), value:68, unit:'%' },
  { _id:'s2', name:'Weather Station FX', type:'weather', fieldId:'1', location:'Field X Centre', status:'online', battery:95, lastReading:new Date(), value:28.2, unit:'°C' },
  { _id:'s3', name:'Soil Temp FM-1', type:'soil_temp', fieldId:'2', location:'Field M', status:'online', battery:72, lastReading:new Date(), value:24.5, unit:'°C' },
  { _id:'s4', name:'Leaf Wetness FZ', type:'leaf_wetness', fieldId:'4', location:'Field Z', status:'offline', battery:15, lastReading:new Date(Date.now()-3600000), value:0, unit:'dry/wet' },
  { _id:'s5', name:'Rainfall Gauge', type:'rain_gauge', fieldId:null, location:'Farm HQ', status:'online', battery:100, lastReading:new Date(), value:0, unit:'mm' },
];

module.exports = router;
