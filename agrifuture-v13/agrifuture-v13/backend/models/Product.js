'use strict';
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  farmer:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:           { type: String, required: true, trim: true },
  description:    { type: String, trim: true },
  category:       { type: String, enum: ['grain','vegetable','fruit','legume','tuber','spice','livestock','dairy','processed','other'], required: true },
  subcategory:    { type: String, trim: true },
  variety:        { type: String, trim: true },
  pricePerUnit:   { type: Number, required: true, min: 0 },
  unit:           { type: String, required: true },
  minimumOrder:   { type: Number, default: 1 },
  availableQty:   { type: Number, required: true, min: 0 },
  grade:          { type: String, enum: ['A','B','C','export','premium','standard','processing'], default: 'standard' },
  harvestDate:    { type: Date },
  expiryDate:     { type: Date },
  certifications: { type: [String], default: [] },
  images:         { type: [String], default: [] },
  location: {
    state:     String,
    city:      String,
    address:   String,
    lat:       Number,
    lng:       Number,
  },
  isOrganic:      { type: Boolean, default: false },
  isAvailable:    { type: Boolean, default: true },
  isFeatured:     { type: Boolean, default: false },
  status:         { type: String, enum: ['draft','pending_approval','approved','rejected','archived'], default: 'pending_approval' },
  approvedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  approvedAt:     Date,
  rejectedReason: String,
  views:          { type: Number, default: 0 },
  totalOrders:    { type: Number, default: 0 },
  avgRating:      { type: Number, default: 0, min: 0, max: 5 },
  totalReviews:   { type: Number, default: 0 },
  tags:           { type: [String], default: [] },
}, { timestamps: true });

productSchema.index({ farmer: 1, status: 1 });
productSchema.index({ category: 1, isAvailable: 1 });
productSchema.index({ status: 1 });
productSchema.index({ 'location.state': 1 });
productSchema.index({ pricePerUnit: 1 });

module.exports = mongoose.model('Product', productSchema);
