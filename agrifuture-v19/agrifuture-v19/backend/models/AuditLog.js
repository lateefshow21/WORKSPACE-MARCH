const mongoose = require('mongoose');
const auditLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: String,
  action: { type: String, required: true },
  resource: { type: String, required: true },
  resourceId: String, resourceName: String,
  changes: mongoose.Schema.Types.Mixed,
  ip: String, userAgent: String,
  severity: { type: String, enum: ['info','warning','critical'], default: 'info' },
  metadata: mongoose.Schema.Types.Mixed,
}, { timestamps: true });
auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ resource: 1, createdAt: -1 });
module.exports = mongoose.model('AuditLog', auditLogSchema);
