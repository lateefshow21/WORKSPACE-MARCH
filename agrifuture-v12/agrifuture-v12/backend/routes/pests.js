const router = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const PestReport = require('../models/PestReport');

router.get('/', protect, async (req, res) => {
  try {
    const { status, severity, fieldId, sort = '-createdAt', limit = 50, page = 1 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (severity) query.severity = severity;
    if (fieldId) query.fieldId = fieldId;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [reports, total] = await Promise.all([
      PestReport.find(query).populate('reportedBy', 'name').sort(sort).limit(parseInt(limit)).skip(skip),
      PestReport.countDocuments(query),
    ]);
    const stats = {
      total: await PestReport.countDocuments(),
      active: await PestReport.countDocuments({ status: 'active' }),
      critical: await PestReport.countDocuments({ severity: 'critical', status: { $ne: 'resolved' } }),
      resolved: await PestReport.countDocuments({ status: 'resolved' }),
    };
    res.json({ success: true, data: reports, total, page: parseInt(page), stats });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const report = await PestReport.create({ ...req.body, reportedBy: req.user.id });
    res.status(201).json({ success: true, data: report });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const report = await PestReport.findById(req.params.id).populate('reportedBy', 'name email').populate('treatmentLogs.appliedBy', 'name');
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    res.json({ success: true, data: report });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/:id', protect, async (req, res) => {
  try {
    const report = await PestReport.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    res.json({ success: true, data: report });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

router.post('/:id/treatment', protect, async (req, res) => {
  try {
    const report = await PestReport.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    report.treatmentLogs.push({ ...req.body, appliedBy: req.user.id });
    if (report.status === 'active') report.status = 'treating';
    await report.save();
    res.json({ success: true, data: report });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

router.delete('/:id', protect, restrictTo('manager', 'admin'), async (req, res) => {
  try {
    await PestReport.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Report deleted' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

module.exports = router;
