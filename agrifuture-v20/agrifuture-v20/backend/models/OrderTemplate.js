'use strict';
const mongoose = require('mongoose');

const templateItemSchema = new mongoose.Schema({
  product:     { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName: { type: String, required: true },
  category:    String,
  quantity:    { type: Number, required: true, min: 0.001 },
  unit:        String,
  targetPrice: Number,
  notes:       String,
}, { _id: false });

const orderTemplateSchema = new mongoose.Schema({
  buyer:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:          { type: String, required: true, trim: true },
  description:   String,
  items:         { type: [templateItemSchema], required: true },
  totalEstimate: Number,
  autoOrder:     { type: Boolean, default: false },
  autoOrderDay:  { type: Number, min: 1, max: 31 },
  lastExecuted:  Date,
  executionCount:{ type: Number, default: 0 },
  tags:          [String],
  active:        { type: Boolean, default: true },
}, { timestamps: true });

orderTemplateSchema.index({ buyer: 1, active: 1 });
module.exports = mongoose.model('OrderTemplate', orderTemplateSchema);
