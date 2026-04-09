const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const CropSchedule = require('../models/CropSchedule');

// GET all crop schedules
router.get('/', auth, async (req, res) => {
  try {
    const { fieldName, season, status, crop } = req.query;
    const filter = { farm: req.user.farm };
    if (fieldName) filter.fieldName = fieldName;
    if (season) filter.season = season;
    if (status) filter.status = status;
    if (crop) filter.crop = new RegExp(crop, 'i');

    const schedules = await CropSchedule.find(filter)
      .populate('field', 'name area')
      .sort({ plantingDate: -1 })
      .limit(200);

    res.json({ success: true, data: schedules, count: schedules.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET single crop schedule
router.get('/:id', auth, async (req, res) => {
  try {
    const schedule = await CropSchedule.findOne({ _id: req.params.id, farm: req.user.farm }).populate('field');
    if (!schedule) return res.status(404).json({ success: false, message: 'Crop schedule not found.' });
    res.json({ success: true, data: schedule });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create crop schedule
router.post('/', auth, async (req, res) => {
  try {
    const schedule = new CropSchedule({ ...req.body, farm: req.user.farm, createdBy: req.user._id });
    await schedule.save();
    res.status(201).json({ success: true, data: schedule });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT update crop schedule
router.put('/:id', auth, async (req, res) => {
  try {
    const schedule = await CropSchedule.findOneAndUpdate(
      { _id: req.params.id, farm: req.user.farm },
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!schedule) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, data: schedule });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PATCH update activity status
router.patch('/:id/activities/:activityId', auth, async (req, res) => {
  try {
    const schedule = await CropSchedule.findOne({ _id: req.params.id, farm: req.user.farm });
    if (!schedule) return res.status(404).json({ success: false, message: 'Not found.' });
    const activity = schedule.activities.id(req.params.activityId);
    if (!activity) return res.status(404).json({ success: false, message: 'Activity not found.' });
    Object.assign(activity, req.body);
    await schedule.save();
    res.json({ success: true, data: schedule });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE crop schedule
router.delete('/:id', auth, async (req, res) => {
  try {
    await CropSchedule.findOneAndDelete({ _id: req.params.id, farm: req.user.farm });
    res.json({ success: true, message: 'Crop schedule deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
