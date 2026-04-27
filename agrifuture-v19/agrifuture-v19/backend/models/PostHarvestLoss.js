'use strict';
const mongoose = require('mongoose');

const lossSchema = new mongoose.Schema({
  farmer:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  crop:        { type: String, required: true },
  lossQty:     { type: Number, required: true, min: 0 },
  unit:        { type: String, default: 'kg' },
  lossValue:   { type: Number, default: 0 },
  cause:       { type: String, enum: ['moisture','pest','disease','physical_damage','market_delay','poor_storage','transport','processing','flood','fire','theft','other'], required: true },
  preventable: { type: Boolean, default: true },
  storageRef:  { type: mongoose.Schema.Types.ObjectId, ref: 'StorageFacility' },
  storageName: String,
  reportedAt:  { type: Date, default: Date.now },
  notes:       String,
  photos:      [String],
}, { timestamps: true });

lossSchema.index({ farmer: 1, reportedAt: -1 });
module.exports = mongoose.model('PostHarvestLoss', lossSchema);
