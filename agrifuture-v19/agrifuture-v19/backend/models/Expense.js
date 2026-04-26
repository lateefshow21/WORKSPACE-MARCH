'use strict';
const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  owner:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:           { type: String, enum: ['fuel','toll','loading','unloading','maintenance','repair','agent','driver_allowance','insurance','parking','fine','other'], required: true },
  vehicle:        String,
  vehicleRef:     { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
  shipmentRef:    { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' },
  shipment:       String,
  amount:         { type: Number, required: true, min: 0 },
  currency:       { type: String, default: 'NGN' },
  date:           { type: Date, required: true, default: Date.now },
  route:          String,
  notes:          String,
  receipt:        String,
  litres:         Number,
  pricePerLitre:  Number,
  fuelStation:    String,
  category:       { type: String, enum: ['operational','fixed','variable','one_off'], default: 'variable' },
  isReimbursable: { type: Boolean, default: false },
  reimbursedAt:   Date,
}, { timestamps: true });

expenseSchema.index({ owner: 1, date: -1 });
expenseSchema.index({ owner: 1, type: 1 });
expenseSchema.index({ vehicle: 1, date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
