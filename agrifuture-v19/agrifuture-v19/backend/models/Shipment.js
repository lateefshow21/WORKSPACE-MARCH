'use strict';
const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema({
  transporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  transporterName: String, vehiclePlate: String, vehicleType: String,
  amount: { type: Number, required: true, min: 0 },
  estimatedDays: Number, message: String,
  status: { type: String, enum: ['pending','accepted','rejected','withdrawn'], default: 'pending' },
  submittedAt: { type: Date, default: Date.now }, respondedAt: Date,
}, { _id: true });

const trackingSchema = new mongoose.Schema({
  status: String, location: String, note: String,
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  timestamp: { type: Date, default: Date.now },
}, { _id: false });

const shipmentSchema = new mongoose.Schema({
  shipmentNumber: { type: String, unique: true, sparse: true },
  order:    { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  farmer:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  buyer:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  transporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  cargo: {
    description: { type: String, required: true },
    weightKg:    { type: Number, required: true, min: 0 },
    items: String, fragile: { type: Boolean, default: false },
    requiresColdChain: { type: Boolean, default: false },
  },
  pickupAddress:   { street: String, city: String, state: String },
  deliveryAddress: { street: String, city: String, state: String },
  distanceKm: Number,
  bids: { type: [bidSchema], default: [] },
  biddingDeadline: Date,
  bidStatus: { type: String, enum: ['open','closed','awarded','cancelled'], default: 'open' },
  agreedPrice: Number, platformFee: { type: Number, default: 0 },
  status: { type: String, enum: [
    'pending','bid_open','bid_awarded','confirmed','pickup_scheduled',
    'picked_up','in_transit','out_for_delivery','delivered',
    'confirmed_delivered','disputed','cancelled','returned',
  ], default: 'pending', index: true },
  paymentToTransporter: { type: String, enum: ['unpaid','processing','paid','on_hold'], default: 'unpaid' },
  paidToTransporterAt: Date,
  pod: { photoUrls: { type: [String], default: [] }, signatureName: String, submittedAt: Date, notes: String },
  trackingCode: String,
  tracking: { type: [trackingSchema], default: [] },
  farmerRating: { type: Number, min: 1, max: 5 }, farmerReview: String,
  buyerRating:  { type: Number, min: 1, max: 5 }, buyerReview: String,
  pickupDate: Date, deliveryDate: Date,
  actualPickupAt: Date, actualDeliveryAt: Date,
  notes: String, adminNotes: String,
  cancelledBy: String, cancelledAt: Date,
}, { timestamps: true });

shipmentSchema.pre('save', async function (next) {
  if (!this.shipmentNumber) {
    const n = await mongoose.model('Shipment').countDocuments();
    this.shipmentNumber = `SHIP-${new Date().getFullYear()}-${String(n+1).padStart(6,'0')}`;
  }
  next();
});
shipmentSchema.index({ farmer: 1, status: 1 });
shipmentSchema.index({ buyer: 1, status: 1 });
shipmentSchema.index({ transporter: 1, status: 1 });
shipmentSchema.index({ bidStatus: 1 });

module.exports = mongoose.model('Shipment', shipmentSchema);
