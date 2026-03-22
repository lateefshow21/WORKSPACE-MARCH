const express = require('express');
const router = express.Router();
const YieldForecast = require('../models/YieldForecast');

// GET all forecasts
router.get('/', async (req, res) => {
  try {
    const forecasts = await YieldForecast.find({ farmId: req.user?._id }).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: forecasts, count: forecasts.length });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// GET single forecast
router.get('/:id', async (req, res) => {
  try {
    const forecast = await YieldForecast.findById(req.params.id);
    if (!forecast) return res.status(404).json({ success: false, error: 'Forecast not found' });
    res.json({ success: true, data: forecast });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// POST run AI yield model
router.post('/run', async (req, res) => {
  try {
    const { crop, area, irrigationType, soilPh, fertilizer, season, scenario = 'base' } = req.body;
    if (!crop || !area) return res.status(400).json({ success: false, error: 'crop and area required' });

    // Yield model coefficients (simplified)
    const baseYields = { Rice: 4.5, Maize: 3.8, Tomato: 28, Chilli: 10, Cassava: 18, Soybean: 2.2 };
    const irrigationFactors = { drip: 1.15, sprinkler: 1.10, flood: 1.0, rainfed: 0.85 };
    const fertilizerFactors = { NPK: 1.12, Organic: 1.05, 'Urea Only': 1.08, None: 0.80 };
    const scenarioFactors = { optimistic: 1.15, base: 1.0, pessimistic: 0.82 };
    const phFactor = soilPh ? (soilPh >= 6.0 && soilPh <= 7.0 ? 1.0 : soilPh < 5.5 || soilPh > 7.5 ? 0.85 : 0.93) : 1.0;

    const baseYield = baseYields[crop] || 4.0;
    const yieldPerHa = baseYield
      * (irrigationFactors[irrigationType] || 1.0)
      * (fertilizerFactors[fertilizer] || 1.0)
      * scenarioFactors[scenario]
      * phFactor;

    const prices = { Rice: 450, Maize: 280, Tomato: 150, Chilli: 1800, Cassava: 120, Soybean: 600 };
    const pricePerTonne = prices[crop] || 400;
    const totalYield = yieldPerHa * parseFloat(area);
    const revenuePerHa = yieldPerHa * pricePerTonne;
    const confidence = Math.round(70 + (irrigationType === 'drip' ? 10 : 5) + (fertilizer === 'NPK' ? 8 : 3));

    const harvestDate = new Date();
    harvestDate.setDate(harvestDate.getDate() + (crop === 'Rice' ? 120 : crop === 'Cassava' ? 365 : 90));

    const forecast = await YieldForecast.create({
      farmId: req.user?._id,
      crop, area: parseFloat(area), irrigationType, soilPh, fertilizer, season, scenario,
      yieldPerHa: Math.round(yieldPerHa * 100) / 100,
      totalYield: Math.round(totalYield * 10) / 10,
      revenuePerHa: Math.round(revenuePerHa),
      totalRevenue: Math.round(revenuePerHa * parseFloat(area)),
      confidence: Math.min(confidence, 95),
      harvestDate,
      risks: [
        'Monitor for pest pressure during growing season',
        'Ensure adequate drainage during heavy rainfall',
        'Apply split fertilizer doses for optimal uptake',
      ],
    });
    res.status(201).json({ success: true, data: forecast });
  } catch (err) { res.status(400).json({ success: false, error: err.message }); }
});

// PATCH update actual yield (post-harvest validation)
router.patch('/:id/actual', async (req, res) => {
  try {
    const { actualYield } = req.body;
    const forecast = await YieldForecast.findById(req.params.id);
    if (!forecast) return res.status(404).json({ success: false, error: 'Forecast not found' });
    const accuracy = Math.round((Math.min(actualYield, forecast.totalYield) / Math.max(actualYield, forecast.totalYield)) * 100);
    const updated = await YieldForecast.findByIdAndUpdate(req.params.id, { actualYield, accuracy }, { new: true });
    res.json({ success: true, data: updated });
  } catch (err) { res.status(400).json({ success: false, error: err.message }); }
});

// DELETE forecast
router.delete('/:id', async (req, res) => {
  try {
    await YieldForecast.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Forecast deleted' });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

module.exports = router;
