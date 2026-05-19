'use strict';
const mongoose = require('mongoose');

const disputeSchema = new mongoose.Schema({
  disputeNumber:  { type: String, unique: true },
  order:          { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  shipment:       { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' },
  raisedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  against:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // admin
  type:           { type: String, enum: ['quality','quantity','payment','delivery','damage','fraud','other'], required: true },
  priority:       { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
  status:         { type: String, enum: ['open','under_review','awaiting_evidence','resolved','closed','escalated'], default: 'open' },
  title:          { type: String, required: true },
  description:    { type: String, required: true },
  evidence:       [{ type: String }],
  claimedAmount:  Number,
  resolution:     { type: String },
  resolvedAmount: Number,
  resolvedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt:     Date,
  messages: [{
    sender:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    senderRole: String,
    message:    String,
    attachments: [String],
    sentAt:     { type: Date, default: Date.now },
  }],
}, { timestamps: true });

disputeSchema.pre('validate', async function(next) {
  if (!this.disputeNumber) {
    const count = await this.constructor.countDocuments();
    this.disputeNumber = `DSP-${Date.now().toString().slice(-6)}-${String(count + 1).padStart(4,'0')}`;
  }
  next();
});

module.exports = mongoose.model('Dispute', disputeSchema);
