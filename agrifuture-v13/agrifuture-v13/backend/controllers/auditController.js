const AuditLog = require('../models/AuditLog');
const getAuditLogs = async (req, res) => {
  try {
    const { resource, action, userId, from, to, severity, page = 1, limit = 30 } = req.query;
    const q = {};
    if (resource) q.resource = resource;
    if (action) q.action = action;
    if (userId) q.userId = userId;
    if (severity) q.severity = severity;
    if (from || to) { q.createdAt = {}; if (from) q.createdAt.$gte = new Date(from); if (to) q.createdAt.$lte = new Date(to); }
    const total = await AuditLog.countDocuments(q);
    const logs = await AuditLog.find(q).populate('userId', 'name email avatar').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    res.json({ success: true, data: logs, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
const getAuditStats = async (req, res) => {
  try {
    const [byAction, byResource, byUser] = await Promise.all([
      AuditLog.aggregate([{ $group: { _id: '$action', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      AuditLog.aggregate([{ $group: { _id: '$resource', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      AuditLog.aggregate([{ $group: { _id: '$userId', count: { $sum: 1 }, name: { $first: '$userName' } } }, { $sort: { count: -1 } }, { $limit: 5 }]),
    ]);
    res.json({ success: true, data: { byAction, byResource, byUser } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
module.exports = { getAuditLogs, getAuditStats };
