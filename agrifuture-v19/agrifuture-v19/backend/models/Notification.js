const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['info', 'success', 'warning', 'error', 'alert'], default: 'info' },
  category: { type: String, enum: ['harvest', 'pest', 'weather', 'task', 'financial', 'equipment', 'system', 'user'], default: 'system' },
  title: { type: String, required: true },
  message: { type: String, required: true },
  link: String,
  icon: String,
  isRead: { type: Boolean, default: false },
  readAt: Date,
  expiresAt: Date,
  priority: { type: String, enum: ['low', 'normal', 'high', 'urgent'], default: 'normal' },
  metadata: mongoose.Schema.Types.Mixed,
  triggeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Notification', notificationSchema);
