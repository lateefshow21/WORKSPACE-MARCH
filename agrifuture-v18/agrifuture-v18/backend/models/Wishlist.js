'use strict';
const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  buyer:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product:      { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName:  { type: String, required: true },
  category:     String,
  targetQty:    Number,
  targetPrice:  Number,
  unit:         String,
  notes:        String,
  autoOrder:    { type: Boolean, default: false },
  autoOrderThreshold: Number,
  notifyOnAvailable:  { type: Boolean, default: true },
  addedAt:      { type: Date, default: Date.now },
}, { timestamps: true });

wishlistSchema.index({ buyer: 1 });
module.exports = mongoose.model('Wishlist', wishlistSchema);
