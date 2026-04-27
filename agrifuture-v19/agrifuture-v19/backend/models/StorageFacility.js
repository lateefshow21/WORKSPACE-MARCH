'use strict';
const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
  crop:        { type: String, required: true },
  qty:         { type: Number, required: true, min: 0 },
  unit:        { type: String, default: 'kg' },
  harvestDate: Date,
  shelfLife:   String,
  condition:   { type: String, enum: ['excellent','good','fair','poor','damaged'], default: 'good' },
  batchId:     String,
  notes:       String,
  addedAt:     { type: Date, default: Date.now },
}, { _id: true });

const storageAlertSchema = new mongoose.Schema({
  type:      { type: String, enum: ['temperature','humidity','capacity','expiry','pest','structural','power'] },
  message:   String,
  severity:  { type: String, enum: ['info','warning','critical'], default: 'warning' },
  active:    { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
}, { _id: true });

const storageFacilitySchema = new mongoose.Schema({
  owner:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:           { type: String, required: true, trim: true },
  type:           { type: String, enum: ['warehouse','cold_room','silo','drying_yard','open_shed','processing','underground','other'], required: true },
  capacityKg:     { type: Number, required: true, min: 0 },
  usedKg:         { type: Number, default: 0, min: 0 },
  tempC:          mongoose.Schema.Types.Mixed,
  humidity:       Number,
  location:       String,
  contents:       [contentSchema],
  alerts:         [storageAlertSchema],
  lastInspection: Date,
  inspectionNotes:String,
  status:         { type: String, enum: ['operational','maintenance','offline'], default: 'operational' },
  photos:         [String],
  estimatedValue: Number,
  monthlyRent:    Number,
}, { timestamps: true });

storageFacilitySchema.index({ owner: 1 });
storageFacilitySchema.virtual('utilizationPct').get(function () {
  return this.capacityKg > 0 ? Math.round((this.usedKg / this.capacityKg) * 100) : 0;
});
storageFacilitySchema.set('toJSON', { virtuals: true });
storageFacilitySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('StorageFacility', storageFacilitySchema);
