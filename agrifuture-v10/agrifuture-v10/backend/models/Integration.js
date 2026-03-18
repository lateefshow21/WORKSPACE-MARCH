'use strict';
const mongoose = require('mongoose');

const integrationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['weather_api','iot_platform','market_data','accounting','erp','blockchain','drone','satellite','telegram','whatsapp','email'], required: true },
  provider: String,
  status: { type: String, enum: ['connected','disconnected','error','pending','rate_limited'], default: 'disconnected' },
  config: {
    apiKey: { type: String, select: false },
    apiSecret: { type: String, select: false },
    baseUrl: String,
    webhookUrl: String,
    syncInterval: Number,
    fieldMappings: mongoose.Schema.Types.Mixed,
    filters: mongoose.Schema.Types.Mixed,
  },
  lastSync: Date,
  lastError: String,
  syncCount: { type: Number, default: 0 },
  dataPoints: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Integration', integrationSchema);
