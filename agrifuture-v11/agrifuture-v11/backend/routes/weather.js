const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');

// GET current weather + 7-day forecast (mock/OpenWeatherMap integration)
router.get('/current', auth, async (req, res) => {
  try {
    const { lat = 9.0765, lon = 7.3986 } = req.query;
    // In production: call OpenWeatherMap API with process.env.WEATHER_API_KEY
    res.json({ success: true, data: {
      location: 'Abuja, Nigeria', lat, lon,
      current: { temp: 28, feelsLike: 31, humidity: 74, windSpeed: 3.2, windDir: 'NE', uvIndex: 7, visibility: 10, condition: 'Partly Cloudy', icon: '02d', pressure: 1012, dewPoint: 22 },
      forecast: Array.from({length:7},(_,i)=>({ date: new Date(Date.now()+i*86400000).toISOString().split('T')[0], tempHigh: 26+Math.round(Math.random()*6), tempLow: 18+Math.round(Math.random()*4), humidity: 60+Math.round(Math.random()*20), rain: Math.round(Math.random()*8), condition: ['Sunny','Partly Cloudy','Cloudy','Light Rain','Heavy Rain'][Math.floor(Math.random()*5)], uvIndex: 3+Math.round(Math.random()*5) })),
      hourly: Array.from({length:24},(_,i)=>({ hour: `${i}:00`, temp: 22+Math.round(Math.sin(i/4)*5)+Math.round(Math.random()*3), humidity: 65+Math.round(Math.random()*15), rain: i>=14&&i<=18?Math.round(Math.random()*4):0 })),
      alerts: req.query.alerts === 'true' ? [{ type:'Heavy Rain Warning', severity:'moderate', message:'Heavy rainfall expected tomorrow 2pm–6pm. Consider drainage preparation.', from: new Date(Date.now()+86400000).toISOString(), to: new Date(Date.now()+104400000).toISOString() }] : [],
      agriMetrics: { soilMoistureIndex: 0.68, evapotranspiration: 4.2, growingDegreeDays: 18, frostRisk: 0, heatStressRisk: 0.2, pesticideSprayWindow: true, irrigationRecommendation: 'Moderate — 15mm deficit expected tomorrow' }
    }});
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET historical weather
router.get('/historical', auth, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const data = Array.from({length:parseInt(days)},(_,i)=>({
      date: new Date(Date.now()-i*86400000).toISOString().split('T')[0],
      tempHigh: 24+Math.round(Math.random()*8), tempLow: 16+Math.round(Math.random()*6),
      rainfall: Math.round(Math.random()*12), humidity: 60+Math.round(Math.random()*25), sunshine: 4+Math.round(Math.random()*6)
    }));
    res.json({ success: true, data, period: { days: parseInt(days), totalRainfall: data.reduce((s,d)=>s+d.rainfall,0).toFixed(1), avgTemp: (data.reduce((s,d)=>s+(d.tempHigh+d.tempLow)/2,0)/data.length).toFixed(1) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST farm-specific weather alert
router.post('/alerts', auth, async (req, res) => {
  try {
    const alert = { ...req.body, _id: Date.now().toString(), farm: req.user.farm, createdBy: req.user._id, createdAt: new Date() };
    res.status(201).json({ success: true, data: alert, message: 'Weather alert configured.' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

module.exports = router;
