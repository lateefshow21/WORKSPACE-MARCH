'use strict';
const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan: { type: String, enum: ['starter','professional','enterprise','custom'], default: 'professional' },
  status: { type: String, enum: ['active','inactive','cancelled','past_due','trialing'], default: 'active' },
  billingCycle: { type: String, enum: ['monthly','annual'], default: 'monthly' },
  price: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  features: [{
    name: String,
    enabled: Boolean,
    limit: mongoose.Schema.Types.Mixed,
    used: mongoose.Schema.Types.Mixed,
  }],
  startDate: { type: Date, default: Date.now },
  endDate: Date,
  nextBillingDate: Date,
  trialEndsAt: Date,
  paymentMethod: { type: String, enum: ['card','bank_transfer','mobile_money'] },
  paymentReference: String,
  invoices: [{
    invoiceId: String,
    amount: Number,
    date: Date,
    status: { type: String, enum: ['paid','pending','failed'] },
    downloadUrl: String,
  }],
  apiUsage: {
    callsThisMonth: { type: Number, default: 0 },
    callsLimit: { type: Number, default: 10000 },
    lastReset: { type: Date, default: Date.now },
  },
  farmProfile: {
    farmName: String,
    hectares: Number,
    crops: [String],
    location: String,
    country: String,
  },
}, { timestamps: true });

subscriptionSchema.index({ user: 1 });
subscriptionSchema.index({ status: 1, plan: 1 });

module.exports = mongoose.model('Subscription', subscriptionSchema);
