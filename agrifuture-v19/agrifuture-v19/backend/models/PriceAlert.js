'use strict';
const mongoose = require('mongoose');

const priceAlertSchema = new mongoose.Schema({
  buyer:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product:       String,
  category:      String,
  targetPrice:   { type: Number, required: true },
  direction:     { type: String, enum: ['below','above'], default: 'below' },
  unit:          String,
  state:         String,
  channels:      {
    email: { type: Boolean, default: true },
    sms:   { type: Boolean, default: false },
    push:  { type: Boolean, default: true },
  },
  active:        { type: Boolean, default: true },
  triggered:     { type: Boolean, default: false },
  triggeredAt:   Date,
  triggeredPrice:Number,
  lastChecked:   Date,
  notes:         String,
}, { timestamps: true });

priceAlertSchema.index({ buyer: 1, active: 1 });
module.exports = mongoose.model('PriceAlert', priceAlertSchema);
