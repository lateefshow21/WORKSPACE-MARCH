'use strict';
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  buyer:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating:      { type: Number, required: true, min: 1, max: 5 },
  review:      { type: String, maxlength: 1000 },
  verified:    { type: Boolean, default: false }, // verified purchase
  createdAt:   { type: Date, default: Date.now },
}, { _id: true });

const productSchema = new mongoose.Schema({
  farmer:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:            { type: String, required: true, trim: true, maxlength: 200 },
  description:     { type: String, maxlength: 2000 },
  category:        { type: String, required: true, enum: ['grain','vegetable','fruit','legume','tuber','spice','livestock','dairy','processed','herbs','nuts','oilseed','root','aquatic','other'], lowercase: true },
  subCategory:     String,
  variety:         String, // specific variety e.g. "FARO 44", "Scotch Bonnet"
  grade:           { type: String, enum: ['A','B','C','export','premium','standard','processing','organic'], default: 'standard' },

  // Pricing
  pricePerUnit:    { type: Number, required: true, min: 0 },
  unit:            { type: String, required: true, default: 'kg' },
  currency:        { type: String, default: 'NGN' },
  bulkPricing: [{
    minQty:        Number,
    maxQty:        Number,
    pricePerUnit:  Number,
  }],
  negotiable:      { type: Boolean, default: false },

  // Stock
  availableQty:    { type: Number, required: true, min: 0, default: 0 },
  minimumOrder:    { type: Number, default: 1 },
  maximumOrder:    Number,
  isAvailable:     { type: Boolean, default: true },

  // Quality & Certs
  harvestDate:     Date,
  expiryDate:      Date,
  moistureContent: Number, // percentage
  certifications:  [String], // ['GlobalG.A.P.', 'NAFDAC', 'Organic', 'NAQS']
  isOrganic:       { type: Boolean, default: false },
  pesticidesUsed:  { type: Boolean, default: false },

  // Location
  location: {
    state:   String,
    city:    String,
    country: { type: String, default: 'Nigeria' },
    lat:     Number,
    lng:     Number,
  },

  // Media
  images:     [String], // URLs
  coverImage: String,
  documents:  [{ name: String, url: String, type: String }], // lab certs, compliance docs

  // Admin approval workflow
  status:      { type: String, enum: ['pending_approval','approved','rejected','archived','suspended'], default: 'pending_approval' },
  approvedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt:  Date,
  rejectedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectedAt:  Date,
  rejectionReason: String,
  isFeatured:  { type: Boolean, default: false },
  featuredUntil: Date,

  // Analytics
  views:       { type: Number, default: 0 },
  inquiries:   { type: Number, default: 0 },
  totalSold:   { type: Number, default: 0 },
  totalOrders: { type: Number, default: 0 },

  // Reviews
  reviews:        [reviewSchema],
  averageRating:  { type: Number, default: 0, min: 0, max: 5 },
  reviewCount:    { type: Number, default: 0 },

  // SEO / discoverability
  tags:           [String],
  searchBoost:    { type: Number, default: 0 },

  // Storage & handling
  storageTemp:    String, // 'ambient', 'cold', 'frozen'
  storageNotes:   String,
  packagingType:  String,

  // Traceability
  farmBlock:      String, // which farm block/field
  batchNumber:    String,
  traceabilityId: String,
}, { timestamps: true });

// Indexes for marketplace search performance
productSchema.index({ farmer: 1, status: 1 });
productSchema.index({ category: 1, status: 1, isAvailable: 1 });
productSchema.index({ status: 1, isFeatured: -1, createdAt: -1 });
productSchema.index({ 'location.state': 1, status: 1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

// Recalculate average rating on review change
productSchema.methods.recalcRating = function() {
  if (!this.reviews?.length) { this.averageRating = 0; this.reviewCount = 0; return; }
  this.reviewCount   = this.reviews.length;
  this.averageRating = Math.round((this.reviews.reduce((s,r) => s + r.rating, 0) / this.reviewCount) * 10) / 10;
};

// Virtual: formatted price
productSchema.virtual('formattedPrice').get(function() {
  return `₦${this.pricePerUnit?.toLocaleString()}/${this.unit}`;
});

module.exports = mongoose.model('Product', productSchema);
