'use strict';
const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  shipmentNumber:  { type: String, unique: true },
  order:           { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  transporter:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  farmer:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  buyer:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status:          { type: String, enum: [
    'pending_assignment',  // no transporter yet
    'quote_requested',     // farmer requested quotes
    'quote_received',      // transporters quoted
    'accepted',            // transporter assigned
    'pickup_scheduled',    // pickup time set
    'picked_up',           // cargo collected
    'in_transit',          // moving
    'out_for_delivery',    // last mile
    'delivered',           // at destination
    'confirmed',           // buyer confirmed
    'failed',              // delivery failed
    'returned',            // returned to farmer
  ], default: 'pending_assignment' },
  vehicleType:     String,
  vehiclePlate:    String,
  driverName:      String,
  driverPhone:     String,
  pickupLocation:  { address: String, lat: Number, lng: Number, scheduledAt: Date, actualAt: Date },
  deliveryLocation: { address: String, lat: Number, lng: Number, scheduledAt: Date, actualAt: Date },
  distanceKm:      Number,
  weightKg:        Number,
  agreedPrice:     Number,
  currency:        { type: String, default: 'NGN' },
  paidToTransporter: { type: Boolean, default: false },
  paidAt:          Date,
  trackingUpdates: [{
    lat:       Number,
    lng:       Number,
    status:    String,
    note:      String,
    timestamp: { type: Date, default: Date.now },
  }],
  proofOfDelivery: {
    signature:   String,
    photo:       String,
    receivedBy:  String,
    receivedAt:  Date,
  },
  rating:          { type: Number, min: 1, max: 5 },
  review:          String,
  transporterBid:  Number,
  bidAcceptedAt:   Date,
  notes:           String,
}, { timestamps: true });

shipmentSchema.pre('validate', async function(next) {
  if (!this.shipmentNumber) {
    const count = await this.constructor.countDocuments();
    this.shipmentNumber = `SHIP-${Date.now().toString().slice(-6)}-${String(count + 1).padStart(4,'0')}`;
  }
  next();
});

module.exports = mongoose.model('Shipment', shipmentSchema);
