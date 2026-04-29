'use strict';
const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const CropEvent = require('../models/CropEvent');

router.use(protect);

router.get('/', async (req, res) => {
  const { month, year, type, fieldName, crop } = req.query;
  const q = { farm: req.user._id };
  if (type) q.type = type;
  if (fieldName) q.fieldName = fieldName;
  if (crop) q.crop = crop;
  if (month && year) {
    const pad = n => String(n).padStart(2,'0');
    q.date = { $gte: `${year}-${pad(month)}-01`, $lte: `${year}-${pad(month)}-31` };
  }
  const events = await CropEvent.find(q).sort({ date: 1 });
  res.json({ success: true, data: events });
});

router.post('/', async (req, res) => {
  const event = await CropEvent.create({ ...req.body, farm: req.user._id });
  res.status(201).json({ success: true, data: event });
});

router.put('/:id', async (req, res) => {
  const event = await CropEvent.findOneAndUpdate({ _id: req.params.id, farm: req.user._id }, req.body, { new: true });
  if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
  res.json({ success: true, data: event });
});

router.patch('/:id/complete', async (req, res) => {
  const event = await CropEvent.findOneAndUpdate({ _id: req.params.id, farm: req.user._id }, { status: 'completed', completedAt: new Date() }, { new: true });
  res.json({ success: true, data: event });
});

router.delete('/:id', async (req, res) => {
  await CropEvent.findOneAndDelete({ _id: req.params.id, farm: req.user._id });
  res.json({ success: true, message: 'Event deleted.' });
});

module.exports = router;
