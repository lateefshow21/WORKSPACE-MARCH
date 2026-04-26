'use strict';
const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  type:        { type: String, enum: ['accident','complaint','violation','damage','late_delivery','other'] },
  description: String,
  date:        Date,
  severity:    { type: String, enum: ['minor','moderate','severe'] },
  resolved:    { type: Boolean, default: false },
  resolvedNote: String,
}, { _id: true });

const driverSchema = new mongoose.Schema({
  owner:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:           { type: String, required: true, trim: true },
  phone:          { type: String, required: true },
  email:          String,
  photo:          String,
  licenseNo:      { type: String, required: true, trim: true },
  licenseClass:   { type: String, enum: ['A','B','C','D','E'], default: 'C' },
  licenseExpiry:  { type: Date, required: true },
  nin:            String,
  status:         { type: String, enum: ['active','off_duty','suspended','terminated'], default: 'active' },
  assignedVehicle:String,
  vehicleRef:     { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
  totalDeliveries:{ type: Number, default: 0 },
  rating:         { type: Number, default: 0, min: 0, max: 5 },
  onTimeRate:     { type: Number, default: 0 },
  incidents:      [incidentSchema],
  joinedAt:       { type: Date, default: Date.now },
  earnings:       { thisMonth: { type: Number, default: 0 }, total: { type: Number, default: 0 } },
  bankDetails:    { bankName: String, accountNo: String, accountName: String },
  emergencyContact: { name: String, phone: String, relation: String },
  notes:          String,
}, { timestamps: true });

driverSchema.index({ owner: 1, status: 1 });
driverSchema.index({ licenseNo: 1 });

module.exports = mongoose.model('Driver', driverSchema);
