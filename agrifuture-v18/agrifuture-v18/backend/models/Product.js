'use strict';
const mongoose = require('mongoose');

const bulkTierSchema = new mongoose.Schema({
  minQty: { type: Number, required: true, min: 1 },
  maxQty: Number, pricePerUnit: { type: Number, required: true, min: 0 }, label: String,
}, { _id: false });

const productSchema = new mongoose.Schema({
  farmer:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:         { type: String, required: true, trim: true, minlength: 2, maxlength: 200 },
  description:  { type: String, maxlength: 5000 },
  category:     { type: String, required: true, enum: ['grain','vegetable','fruit','legume','tuber','spice','livestock','dairy','processed','herbs','nuts','oilseed','root','aquatic','other'], lowercase: true },
  subCategory:  String, variety: String,
  grade:        { type: String, enum: ['A','B','C','export','premium','standard','processing','organic'], default: 'standard' },
  unit:         { type: String, required: true, default: 'kg' },
  pricePerUnit: { type: Number, required: true, min: 0 },
  minOrderQty:  { type: Number, default: 1, min: 0 },
  maxOrderQty:  Number,
  availableQty: { type: Number, required: true, min: 0, default: 0 },
  reservedQty:  { type: Number, default: 0, min: 0 },
  soldQty:      { type: Number, default: 0, min: 0 },
  bulkPricing:  { type: [bulkTierSchema], default: [] },
  negotiable:   { type: Boolean, default: true },
  maxDiscount:  { type: Number, default: 20, min: 0, max: 100 },
  harvestDate:  Date, bestBefore: Date, season: String,
  origin: String, farmLocation: String, farmState: String,
  certifications: { type: [String], default: [] },
  processingMethod: String, storageMethod: String, packaging: String, shelfLife: String,
  images:       { type: [String], default: [] },
  documents:    { type: [String], default: [] },
  status:       { type: String, enum: ['draft','pending_approval','approved','rejected','archived','out_of_stock'], default: 'pending_approval' },
  isAvailable:  { type: Boolean, default: false },
  isFeatured:   { type: Boolean, default: false },
  rejectedReason: String,
  approvedAt:   Date, approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tags:         { type: [String], default: [] },
  viewCount:    { type: Number, default: 0 },
  orderCount:   { type: Number, default: 0 },
  totalSoldQty: { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 },
  rating:       { type: Number, default: 0, min: 0, max: 5 },
  reviewCount:  { type: Number, default: 0 },
  weightKg:     Number,
  fragile:      { type: Boolean, default: false },
  requiresColdChain: { type: Boolean, default: false },
  isDeleted:    { type: Boolean, default: false },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

productSchema.index({ farmer: 1, status: 1 });
productSchema.index({ category: 1, status: 1, isAvailable: 1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.pre('save', function (next) {
  if (this.availableQty === 0) this.isAvailable = false;
  if (this.status !== 'approved') this.isAvailable = false;
  next();
});
productSchema.virtual('inStock').get(function(){ return (this.availableQty - (this.reservedQty||0)) > 0; });
productSchema.virtual('priceDisplay').get(function(){ return `₦${this.pricePerUnit?.toLocaleString()}/${this.unit}`; });

module.exports = mongoose.model('Product', productSchema);
