'use strict';
const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const Livestock = require('../models/Livestock');

router.use(protect);

// GET /api/livestock - list with filters
router.get('/', async (req, res) => {
  const { species, healthStatus, purpose, paddock, search, limit = 50, page = 1 } = req.query;
  const q = { farm: req.user._id };
  if (species) q.species = species;
  if (healthStatus) q.healthStatus = healthStatus;
  if (purpose) q.purpose = purpose;
  if (paddock) q.paddock = paddock;
  if (search) q.$or = [{ tagId: { $regex: search, $options: 'i' } }, { name: { $regex: search, $options: 'i' } }];
  const [animals, total] = await Promise.all([
    Livestock.find(q).sort({ createdAt: -1 }).limit(Number(limit)).skip((Number(page)-1)*Number(limit)),
    Livestock.countDocuments(q),
  ]);
  res.json({ success: true, data: animals, total, pages: Math.ceil(total / Number(limit)) });
});

// GET /api/livestock/stats
router.get('/stats', async (req, res) => {
  const farm = req.user._id;
  const [total, bySpecies, byHealth] = await Promise.all([
    Livestock.countDocuments({ farm, healthStatus: { $ne: 'deceased' } }),
    Livestock.aggregate([{ $match: { farm } }, { $group: { _id: '$species', count: { $sum: 1 }, avgWeight: { $avg: '$weight' } } }]),
    Livestock.aggregate([{ $match: { farm } }, { $group: { _id: '$healthStatus', count: { $sum: 1 } } }]),
  ]);
  res.json({ success: true, data: { total, bySpecies, byHealth } });
});

// GET /api/livestock/:id
router.get('/:id', async (req, res) => {
  const animal = await Livestock.findOne({ _id: req.params.id, farm: req.user._id });
  if (!animal) return res.status(404).json({ success: false, message: 'Animal not found.' });
  res.json({ success: true, data: animal });
});

// POST /api/livestock
router.post('/', async (req, res) => {
  const animal = await Livestock.create({ ...req.body, farm: req.user._id });
  res.status(201).json({ success: true, data: animal });
});

// PUT /api/livestock/:id
router.put('/:id', async (req, res) => {
  const animal = await Livestock.findOneAndUpdate({ _id: req.params.id, farm: req.user._id }, req.body, { new: true, runValidators: true });
  if (!animal) return res.status(404).json({ success: false, message: 'Animal not found.' });
  res.json({ success: true, data: animal });
});

// POST /api/livestock/:id/vet-visit
router.post('/:id/vet-visit', async (req, res) => {
  const animal = await Livestock.findOne({ _id: req.params.id, farm: req.user._id });
  if (!animal) return res.status(404).json({ success: false, message: 'Animal not found.' });
  animal.vetHistory.unshift(req.body);
  if (req.body.date) animal.lastVetCheck = req.body.date;
  await animal.save();
  res.json({ success: true, data: animal });
});

// POST /api/livestock/:id/vaccination
router.post('/:id/vaccination', async (req, res) => {
  const animal = await Livestock.findOne({ _id: req.params.id, farm: req.user._id });
  if (!animal) return res.status(404).json({ success: false, message: 'Animal not found.' });
  animal.vaccinations.unshift(req.body);
  await animal.save();
  res.json({ success: true, data: animal });
});

// POST /api/livestock/:id/weight
router.post('/:id/weight', async (req, res) => {
  const { weight, date, notes } = req.body;
  const animal = await Livestock.findOne({ _id: req.params.id, farm: req.user._id });
  if (!animal) return res.status(404).json({ success: false, message: 'Animal not found.' });
  animal.weightHistory.unshift({ weight, date: date || new Date().toISOString().split('T')[0], notes });
  animal.weight = weight;
  await animal.save();
  res.json({ success: true, data: animal });
});

// DELETE /api/livestock/:id
router.delete('/:id', async (req, res) => {
  await Livestock.findOneAndDelete({ _id: req.params.id, farm: req.user._id });
  res.json({ success: true, message: 'Animal removed.' });
});

module.exports = router;
