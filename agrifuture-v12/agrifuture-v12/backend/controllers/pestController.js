const PestReport = require('../models/PestReport');
const Activity = require('../models/Activity');

const getPestReports = async (req, res) => {
  try {
    const { status, severity, type, fieldId } = req.query;
    const query = {};
    if (status) query.status = status;
    if (severity) query.severity = severity;
    if (type) query.type = type;
    if (fieldId) query.fieldId = fieldId;
    const reports = await PestReport.find(query)
      .populate('reportedBy', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: reports });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createPestReport = async (req, res) => {
  try {
    const report = await PestReport.create({ ...req.body, reportedBy: req.user.id });
    await Activity.create({
      userId: req.user.id, type: 'pest_report',
      title: `Pest Alert: ${report.title}`,
      message: `${report.severity.toUpperCase()} severity ${report.type} reported on ${report.fieldName}.`,
      severity: report.severity === 'critical' ? 'error' : 'warning',
    });
    res.status(201).json({ success: true, data: report });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const updatePestReport = async (req, res) => {
  try {
    const report = await PestReport.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
    if (req.body.status === 'resolved') report.resolvedAt = new Date();
    await report.save();
    res.json({ success: true, data: report });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const deletePestReport = async (req, res) => {
  try {
    await PestReport.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Report deleted.' });
  } catch {
    res.status(500).json({ success: false, message: 'Delete failed.' });
  }
};

module.exports = { getPestReports, createPestReport, updatePestReport, deletePestReport };
