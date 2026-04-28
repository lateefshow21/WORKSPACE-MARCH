'use strict';
const mongoose = require('mongoose');

const maintenanceLogSchema = new mongoose.Schema({
  type:             { type: String, required: true, trim: true },
  description:      String,
  cost:             { type: Number, default: 0, min: 0 },
  mileageAtService: Number,
  performedBy:      String,
  garage:           String,
  nextDueMileage:   Number,
  nextDueDate:      Date,
  receipts:         [String],
  date:             { type: Date, default: Date.now },
}, { _id: true });

const vehicleSchema = new mongoose.Schema({
  owner:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plateNumber:   { type: String, required: true, unique: true, uppercase: true, trim: true },
  make:          { type: String, required: true, trim: true },
  model:         { type: String, required: true, trim: true },
  year:          { type: Number, required: true },
  type:          { type: String, enum: ['truck','van','heavy_truck','pickup','refrigerated','flatbed','tanker','bike'], required: true },
  capacityKg:    { type: Number, required: true, min: 0 },
  fuelType:      { type: String, enum: ['diesel','petrol','gas','electric','hybrid'], default: 'diesel' },
  color:         String,
  vinNumber:     String,
  status:        { type: String, enum: ['active','maintenance','idle','inactive','sold'], default: 'idle' },
  mileageKm:     { type: Number, default: 0 },
  maintenanceLogs: [maintenanceLogSchema],
  lastService:   Date,
  nextService:   Date,
  insurance:     { provider: String, policyNo: String, expiry: Date, amount: Number },
  roadworthiness:{ certNo: String, expiry: Date },
  driver:        { name: String, phone: String, licenseNo: String },
  activeShipment:{ type: mongoose.Schema.Types.ObjectId, ref: 'Shipment', default: null },
  totalEarnings: { type: Number, default: 0 },
  totalJobs:     { type: Number, default: 0 },
  maintenanceNote: String,
  photos:        [String],
}, { timestamps: true });

vehicleSchema.index({ owner: 1, status: 1 });
vehicleSchema.index({ plateNumber: 1 }, { unique: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);
