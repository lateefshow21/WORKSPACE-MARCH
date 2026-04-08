'use strict';
const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName: { type: String, required: true },
  category: String, unit: { type: String, default: 'kg' },
  quantity: { type: Number, required: true, min: 0.001 },
  pricePerUnit: { type: Number, required: true, min: 0 },
  subtotal: { type: Number, required: true, min: 0 },
  grade: String, notes: String,
}, { _id: true });

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true, sparse: true },
  buyer:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  farmer:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items:       { type: [itemSchema], required: true, validate: [a => a.length > 0, 'Min 1 item'] },
  subtotal:    { type: Number, required: true, min: 0 },
  deliveryFee: { type: Number, default: 0, min: 0 },
  taxAmount:   { type: Number, default: 0, min: 0 },
  discount:    { type: Number, default: 0, min: 0 },
  totalAmount: { type: Number, required: true, min: 0 },
  platformFee: { type: Number, default: 0, min: 0 },
  currency:    { type: String, default: 'NGN' },
  status: { type: String, enum: [
    'pending','confirmed','payment_pending','paid','preparing',
    'ready_for_pickup','shipped','in_transit','delivered',
    'confirmed_delivered','completed','cancelled','disputed','refunded',
  ], default: 'pending', index: true },
  cancelReason: String, cancelledBy: String, cancelledAt: Date,
  paymentStatus: { type: String, enum: ['unpaid','pending','paid','failed','refunded','partial'], default: 'unpaid' },
  paymentMethod: String, paymentRef: String, paymentPaidAt: Date,
  deliveryType: { type: String, enum: ['pickup','delivery','marketplace'], default: 'delivery' },
  deliveryAddress: { street: String, city: String, state: String, country: { type: String, default: 'Nigeria' } },
  preferredDeliveryDate: Date, actualDeliveryDate: Date,
  deliveryInstructions: String,
  shipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' },
  contract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract' },
  negotiable: { type: Boolean, default: false },
  negotiationRounds: { type: Array, default: [] },
  buyerNotes: String, farmerNotes: String, adminNotes: String,
  buyerRating: { type: Number, min: 1, max: 5 }, buyerReview: String,
  farmerRating: { type: Number, min: 1, max: 5 }, farmerReview: String,
  timeline: { type: Array, default: [] },
  confirmedAt: Date, paidAt: Date, shippedAt: Date,
  deliveredAt: Date, completedAt: Date,
  source: { type: String, enum: ['direct','marketplace','contract','template','api'], default: 'marketplace' },
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const n = await mongoose.model('Order').countDocuments();
    this.orderNumber = `ORD-${new Date().getFullYear()}-${String(n+1).padStart(6,'0')}`;
  }
  next();
});
orderSchema.index({ buyer: 1, status: 1 });
orderSchema.index({ farmer: 1, status: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.virtual('isPaid').get(function(){ return this.paymentStatus === 'paid'; });
orderSchema.virtual('isActive').get(function(){ return !['completed','cancelled','refunded'].includes(this.status); });

module.exports = mongoose.model('Order', orderSchema);
