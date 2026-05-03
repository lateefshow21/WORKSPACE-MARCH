const AuditLog = require('../models/AuditLog');
const log = async ({ userId, userName, action, resource, resourceId, resourceName, changes, req, severity = 'info', metadata = {} }) => {
  try {
    await AuditLog.create({ userId, userName, action, resource, resourceId: resourceId?.toString(), resourceName, changes, ip: req?.ip || req?.headers?.['x-forwarded-for'], userAgent: req?.headers?.['user-agent'], severity, metadata });
  } catch (err) { console.error('[Audit]', err.message); }
};
module.exports = { log };
