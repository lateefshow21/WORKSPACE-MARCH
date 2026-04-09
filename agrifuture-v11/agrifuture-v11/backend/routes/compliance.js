'use strict';
const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const ComplianceRecord = require('../models/ComplianceRecord');

router.use(protect);

router.get('/', async (req, res) => {
  const { recordType, status, certType } = req.query;
  const q = { farm: req.user._id };
  if (recordType) q.recordType = recordType;
  if (status) q.status = status;
  if (certType) q.certType = certType;
  const records = await ComplianceRecord.find(q).sort({ createdAt: -1 });
  res.json({ success: true, data: records });
});

router.get('/score', async (req, res) => {
  const farm = req.user._id;
  const certs = await ComplianceRecord.find({ farm, recordType: 'certificate' });
  const valid = certs.filter(c => c.status === 'valid').length;
  const score = certs.length ? Math.round((valid / certs.length) * 100) : 0;
  const expiringSoon = certs.filter(c => {
    if (!c.expiryDate) return false;
    const days = Math.round((new Date(c.expiryDate) - new Date()) / 86400000);
    return days >= 0 && days <= 30;
  }).length;
  res.json({ success: true, data: { score, total: certs.length, valid, expiringSoon } });
});

router.post('/', async (req, res) => {
  const record = await ComplianceRecord.create({ ...req.body, farm: req.user._id });
  res.status(201).json({ success: true, data: record });
});

router.put('/:id', async (req, res) => {
  const record = await ComplianceRecord.findOneAndUpdate({ _id: req.params.id, farm: req.user._id }, req.body, { new: true });
  if (!record) return res.status(404).json({ success: false, message: 'Record not found.' });
  res.json({ success: true, data: record });
});

router.patch('/:id/complete', async (req, res) => {
  const record = await ComplianceRecord.findOneAndUpdate({ _id: req.params.id, farm: req.user._id }, { completed: true, completedAt: new Date() }, { new: true });
  res.json({ success: true, data: record });
});

router.delete('/:id', async (req, res) => {
  await ComplianceRecord.findOneAndDelete({ _id: req.params.id, farm: req.user._id });
  res.json({ success: true, message: 'Record deleted.' });
});

module.exports = router;
