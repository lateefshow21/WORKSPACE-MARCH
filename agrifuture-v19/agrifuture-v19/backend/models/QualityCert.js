'use strict';
const mongoose = require('mongoose');

const qualityCertSchema = new mongoose.Schema({
  farmer:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  certNumber:   { type: String, required: true, trim: true },
  type:         { type: String, enum: ['organic','grade_a','grade_b','processing','export','halal','gap','iso','nafdac','son','naqs','fairtrade','other'], required: true },
  issuer:       { type: String, required: true },
  status:       { type: String, enum: ['active','expired','pending','pending_renewal','suspended','rejected'], default: 'pending' },
  issuedDate:   Date,
  expiryDate:   { type: Date, required: true },
  product:      String,
  scope:        String,
  inspectionDate:   Date,
  nextInspection:   Date,
  inspectorName:    String,
  documentUrl:      String,
  renewalRequestedAt: Date,
  renewalNotes:     String,
  adminNotes:       String,
  verifiedByAdmin:  { type: Boolean, default: false },
}, { timestamps: true });

qualityCertSchema.index({ farmer: 1, status: 1 });
qualityCertSchema.index({ expiryDate: 1 });
qualityCertSchema.virtual('daysToExpiry').get(function () {
  return Math.round((this.expiryDate - new Date()) / 86400000);
});
qualityCertSchema.set('toJSON', { virtuals: true });
qualityCertSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('QualityCert', qualityCertSchema);
