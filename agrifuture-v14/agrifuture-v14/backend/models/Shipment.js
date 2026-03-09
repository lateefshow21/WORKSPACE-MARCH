'use strict';
const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema({
  transporter:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:        { type: Number, required: true, min: 0 },
  vehicleType:   String,
  vehiclePlate:  String,
  estimatedDays: Number,
  notes:         String,
  submittedAt:   { type: Date, default: Date.now },
  status:        { type: String, enum: ['pending','accepted','rejected'], default: 'pending' },
}, { _id: true });

const trackingSchema = new mongoose.Schema({
  lat:       Number,
  lng:       Number,
  address:   String,
  note:      String,
  timestamp: { type: Date, default: Date.now },
}, { _id: false });

const shipmentSchema = new mongoose.Schema({
  shipmentNumber: { type: String, unique: true },
  order:     { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  farmer:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  buyer:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  transporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  // Addresses
  pickupAddress: {
    address: String, city: String, state: String,
    country: { type: String, default: 'Nigeria' },
    lat: Number, lng: Number, contactName: String, contactPhone: String,
  },
  deliveryAddress: {
    address: String, city: String, state: String,
    country: { type: String, default: 'Nigeria' },
    lat: Number, lng: Number, contactName: String, contactPhone: String,
  },

  // Cargo details
  cargo: {
    description:  String,
    totalWeight:  Number, // kg
    totalVolume:  Number, // m3
    items:        [{ name: String, qty: Number, unit: String, weight: Number }],
    requiresCold: { type: Boolean, default: false },
    fragile:      { type: Boolean, default: false },
    hazardous:    { type: Boolean, default: false },
    specialNotes: String,
  },

  // Pricing & bidding
  estimatedDistance: Number, // km
  bids:              [bidSchema],
  acceptedBid:       { type: mongoose.Schema.Types.ObjectId }, // ref to bid _id
  agreedPrice:       Number,
  platformFee:       Number, // 8% of agreed price
  netTransporterPay: Number,
  currency:          { type: String, default: 'NGN' },
  paymentToTransporter: { type: String, enum: ['unpaid','processing','paid'], default: 'unpaid' },
  paymentPaidAt:     Date,

  // Status lifecycle
  status: { type: String, enum: [
    'pending_assignment', // farmer created, no bids yet
    'quote_requested',    // farmer published, awaiting bids
    'quote_received',     // at least one bid
    'accepted',           // farmer accepted a bid
    'awaiting_pickup',    // transporter confirmed, on way to farm
    'picked_up',          // transporter has cargo
    'in_transit',         // en route
    'arrived',            // at destination
    'delivered',          // left at destination
    'confirmed',          // buyer confirmed receipt
    'disputed',           // dispute raised
    'cancelled',          // cancelled
    'failed',             // delivery failed
  ], default: 'pending_assignment' },

  // Scheduling
  requestedPickupDate:  Date,
  requestedDeliveryDate: Date,
  actualPickupDate:     Date,
  actualDeliveryDate:   Date,

  // Driver details (from accepted transporter)
  driverName:   String,
  driverPhone:  String,
  vehiclePlate: String,
  vehicleType:  String,

  // Live tracking
  trackingUpdates: [trackingSchema],
  currentLocation: {
    lat: Number, lng: Number, address: String, updatedAt: Date,
  },

  // Proof of delivery
  proofOfDelivery: {
    receiverName:   String,
    receiverPhone:  String,
    signatureUrl:   String,
    photoUrls:      [String],
    notes:          String,
    receivedAt:     Date,
  },

  // Rating
  buyerRating:   { type: Number, min: 1, max: 5 },
  buyerReview:   String,
  farmerRating:  { type: Number, min: 1, max: 5 },

  farmerNotes:      String,
  transporterNotes: String,
  adminNotes:       String,
}, { timestamps: true });

shipmentSchema.index({ farmer: 1, status: 1 });
shipmentSchema.index({ buyer: 1, status: 1 });
shipmentSchema.index({ transporter: 1, status: 1 });
shipmentSchema.index({ status: 1 });
shipmentSchema.index({ shipmentNumber: 1 }, { unique: true, sparse: true });

shipmentSchema.pre('validate', async function(next) {
  if (!this.shipmentNumber) {
    const count = await this.constructor.countDocuments();
    this.shipmentNumber = `SHIP-${Date.now().toString().slice(-6)}-${String(count + 1).padStart(4,'0')}`;
  }
  next();
});

module.exports = mongoose.model('Shipment', shipmentSchema);
