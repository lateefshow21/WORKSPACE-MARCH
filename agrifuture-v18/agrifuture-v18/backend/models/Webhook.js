'use strict';
const mongoose = require('mongoose');

const webhookSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: String,
  url: { type: String, required: true },
  secret: { type: String, select: false },
  events: [{ type: String }],
  isActive: { type: Boolean, default: true },
  headers: mongoose.Schema.Types.Mixed,
  retryCount: { type: Number, default: 3 },
  lastDelivery: Date,
  deliveryCount: { type: Number, default: 0 },
  failureCount: { type: Number, default: 0 },
  lastStatus: Number,
}, { timestamps: true });

module.exports = mongoose.model('Webhook', webhookSchema);
