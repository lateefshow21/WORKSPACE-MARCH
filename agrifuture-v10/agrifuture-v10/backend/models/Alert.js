'use strict';
const mongoose = require('mongoose');

const alertRuleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, enum: ['financial','weather','pest','equipment','sensor','market','compliance','inventory','drone'], required: true },
  field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  fieldName: String,
  condition: {
    metric: String,
    operator: { type: String, enum: ['gt','lt','gte','lte','eq','neq','between'] },
    threshold: mongoose.Schema.Types.Mixed,
    thresholdHigh: Number,
  },
  severity: { type: String, enum: ['info','warning','critical'], default: 'warning' },
  channels: { type: [String], enum: ['email','sms','push','telegram','webhook'], default: ['email'] },
  isActive: { type: Boolean, default: true },
  cooldownMinutes: { type: Number, default: 60 },
  lastTriggered: Date,
  triggerCount: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const alertEventSchema = new mongoose.Schema({
  rule: { type: mongoose.Schema.Types.ObjectId, ref: 'AlertRule' },
  ruleName: String,
  category: String,
  severity: { type: String, enum: ['info','warning','critical'] },
  title: String,
  message: String,
  value: mongoose.Schema.Types.Mixed,
  threshold: mongoose.Schema.Types.Mixed,
  fieldName: String,
  isRead: { type: Boolean, default: false },
  isAcknowledged: { type: Boolean, default: false },
  acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  acknowledgedAt: Date,
  resolvedAt: Date,
  metadata: mongoose.Schema.Types.Mixed,
}, { timestamps: true });

alertEventSchema.index({ createdAt: -1 });
alertEventSchema.index({ isRead: 1, createdAt: -1 });
alertEventSchema.index({ severity: 1, createdAt: -1 });

module.exports = {
  AlertRule: mongoose.model('AlertRule', alertRuleSchema),
  AlertEvent: mongoose.model('AlertEvent', alertEventSchema),
};
