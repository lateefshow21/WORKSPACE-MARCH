'use strict';
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product:        { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName:    { type: String, required: true },
  quantity:       { type: Number, required: true, min: 0.001 },
  unit:           { type: String, required: true },
  pricePerUnit:   { type: Number, required: true, min: 0 },
  totalPrice:     { type: Number, required: true, min: 0 },
  grade:          { type: String },
  notes:          { type: String },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber:    { type: String, unique: true, required: true },
  buyer:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  farmer:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  transporter:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  items:          { type: [orderItemSchema], required: true },
  subtotal:       { type: Number, required: true, min: 0 },
  deliveryFee:    { type: Number, default: 0 },
  taxAmount:      { type: Number, default: 0 },
  discount:       { type: Number, default: 0 },
  totalAmount:    { type: Number, required: true, min: 0 },
  currency:       { type: String, default: 'NGN' },
  status:         { type: String, enum: [
    'pending',          // buyer placed order
    'confirmed',        // farmer confirmed
    'payment_pending',  // awaiting payment
    'paid',             // payment confirmed
    'preparing',        // farmer preparing
    'ready_for_pickup', // ready for transporter
    'picked_up',        // transporter picked up
    'in_transit',       // en route to buyer
    'delivered',        // delivered
    'completed',        // buyer confirmed receipt
    'cancelled',        // cancelled
    'disputed',         // under dispute
    'refunded',         // refunded
  ], default: 'pending' },
  paymentStatus:  { type: String, enum: ['unpaid','pending','paid','failed','refunded'], default: 'unpaid' },
  paymentMethod:  { type: String, enum: ['bank_transfer','card','paystack','flutterwave','cash','credit'] },
  paymentRef:     { type: String },
  paymentPaidAt:  { type: Date },
  deliveryAddress: {
    street:  String, city: String, state: String,
    country: { type: String, default: 'Nigeria' },
    lat: Number, lng: Number,
  },
  pickupAddress:  {
    street: String, city: String, state: String,
    country: { type: String, default: 'Nigeria' },
    lat: Number, lng: Number,
  },
  deliveryType:   { type: String, enum: ['pickup','delivery','marketplace'], default: 'delivery' },
  requestedDeliveryDate: Date,
  actualDeliveryDate: Date,
  estimatedDeliveryDate: Date,
  specialInstructions: String,
  farmerNotes:    String,
  transporterNotes: String,
  timeline: [{
    status:     String,
    note:       String,
    updatedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedAt:  { type: Date, default: Date.now },
  }],
  dispute:        { type: mongoose.Schema.Types.ObjectId, ref: 'Dispute', default: null },
  review:         {
    buyerRating:    { type: Number, min: 1, max: 5 },
    buyerReview:    String,
    farmerRating:   { type: Number, min: 1, max: 5 },
    farmerReview:   String,
    transporterRating: { type: Number, min: 1, max: 5 },
    transporterReview: String,
    reviewedAt:     Date,
  },
}, { timestamps: true });

orderSchema.index({ buyer: 1, status: 1 });
orderSchema.index({ farmer: 1, status: 1 });
orderSchema.index({ transporter: 1, status: 1 });
orderSchema.index({ orderNumber: 1 }, { unique: true });
orderSchema.index({ createdAt: -1 });

// Auto-generate order number
orderSchema.pre('validate', async function(next) {
  if (!this.orderNumber) {
    const count = await this.constructor.countDocuments();
    this.orderNumber = `ORD-${Date.now().toString().slice(-6)}-${String(count + 1).padStart(4,'0')}`;
  }
  next();
});

// Push to timeline on status change
orderSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    this.timeline.push({ status: this.status, updatedAt: new Date() });
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
