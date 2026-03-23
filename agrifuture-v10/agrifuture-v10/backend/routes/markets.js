const router = require('express').Router();
const { protect } = require('../middlewares/auth');

router.use(protect);

const prices = [
  { crop: 'Rice', variety: 'FARO 44', marketPrice: 480, unit: 'per 50kg bag', market: 'Kano Central Market', trend: 'up', change: 5.2, forecast: 500, lastUpdated: new Date().toISOString() },
  { crop: 'Tomato', variety: 'UC 82B', marketPrice: 12000, unit: 'per crate (64kg)', market: 'Mile 12 Lagos', trend: 'down', change: -8.4, forecast: 10500, lastUpdated: new Date().toISOString() },
  { crop: 'Pepper', variety: 'Tatashe', marketPrice: 3500, unit: 'per basket', market: 'Dawanau Market', trend: 'stable', change: 0.8, forecast: 3600, lastUpdated: new Date().toISOString() },
  { crop: 'Maize', variety: 'OBA Super 9', marketPrice: 240, unit: 'per 90kg bag', market: 'Kaduna Market', trend: 'up', change: 12.1, forecast: 265, lastUpdated: new Date().toISOString() },
  { crop: 'Cassava', variety: 'TMS 30572', marketPrice: 45000, unit: 'per tonne', market: 'Ibadan Market', trend: 'stable', change: 1.2, forecast: 46000, lastUpdated: new Date().toISOString() },
  { crop: 'Groundnut', variety: 'SAMNUT 24', marketPrice: 680, unit: 'per 75kg bag', market: 'Kano Market', trend: 'up', change: 7.8, forecast: 720, lastUpdated: new Date().toISOString() },
  { crop: 'Cowpea', variety: 'IT99K', marketPrice: 900, unit: 'per 60kg bag', market: 'Maiduguri Market', trend: 'up', change: 3.4, forecast: 940, lastUpdated: new Date().toISOString() },
  { crop: 'Yam', variety: 'White Yam', marketPrice: 2800, unit: 'per 50kg yam', market: 'Abuja Central', trend: 'down', change: -4.2, forecast: 2600, lastUpdated: new Date().toISOString() },
];

const buyers = [
  { _id: 'b1', name: 'Dangote Flour Mills', crop: 'Wheat', priceOffered: 285, unit: 'per 90kg bag', location: 'Lagos', minQuantity: 500, maxQuantity: 5000, paymentTerms: '7 days after delivery', contact: 'procurement@dangote.com', verified: true, rating: 4.8 },
  { _id: 'b2', name: 'Olam Nigeria', crop: 'Rice', priceOffered: 495, unit: 'per 50kg bag', location: 'Kano', minQuantity: 100, maxQuantity: 2000, paymentTerms: 'Cash on delivery', contact: 'buying@olam.com', verified: true, rating: 4.6 },
  { _id: 'b3', name: 'UAC Foods Ltd', crop: 'Tomato', priceOffered: 13500, unit: 'per crate', location: 'Lagos', minQuantity: 50, maxQuantity: 500, paymentTerms: '14 days', contact: 'supply@uacfoods.com', verified: true, rating: 4.3 },
  { _id: 'b4', name: 'Flour Mills of Nigeria', crop: 'Maize', priceOffered: 255, unit: 'per 90kg bag', location: 'Apapa', minQuantity: 1000, maxQuantity: 10000, paymentTerms: '30 days', contact: 'grains@fmnplc.com', verified: true, rating: 4.7 },
];

router.get('/prices', (req, res) => {
  const { crop, trend } = req.query;
  let data = [...prices];
  if (crop) data = data.filter(p => p.crop.toLowerCase() === crop.toLowerCase());
  if (trend) data = data.filter(p => p.trend === trend);
  res.json({ success: true, data, total: data.length, lastUpdated: new Date().toISOString() });
});

router.get('/buyers', (req, res) => {
  const { crop } = req.query;
  let data = [...buyers];
  if (crop) data = data.filter(b => b.crop.toLowerCase() === crop.toLowerCase());
  res.json({ success: true, data, total: data.length });
});

router.get('/price-history/:crop', (req, res) => {
  const history = Array.from({ length: 12 }, (_, i) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i],
    price: Math.round(400 + Math.random() * 200 + i * 8),
    volume: Math.round(800 + Math.random() * 400),
  }));
  res.json({ success: true, data: { crop: req.params.crop, history, avgPrice: 480, minPrice: 390, maxPrice: 520 } });
});

router.post('/price-alert', (req, res) => {
  const { crop, targetPrice, direction } = req.body;
  res.status(201).json({ success: true, message: `Alert created for ${crop} ${direction} ${targetPrice}`, data: req.body });
});

module.exports = router;
