'use strict';
const mongoose = require('mongoose');

const msgSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderName: String, senderRole: String,
  content: { type: String, required: true, maxlength: 5000 },
  attachments: { type: [String], default: [] },
  isAdminNote: { type: Boolean, default: false },
  sentAt: { type: Date, default: Date.now },
}, { _id: true });

const disputeSchema = new mongoose.Schema({
  disputeNumber: { type: String, unique: true, sparse: true },
  order:     { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  shipment:  { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' },
  initiator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  initiatorRole: { type: String, enum: ['buyer','farmer','transporter'] },
  respondent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  respondentRole: String,
  type: { type: String, enum: ['quality_issue','quantity_mismatch','late_delivery','non_delivery','damage','payment_dispute','fraud','contract_breach','other'], required: true },
  priority: { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
  subject: { type: String, required: true, maxlength: 300 },
  description: { type: String, required: true, maxlength: 10000 },
  evidence: { type: [String], default: [] },
  claimAmount: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: [
    'open','under_review','awaiting_response','escalated','mediation',
    'resolved_buyer','resolved_farmer','resolved_split','closed','withdrawn',
  ], default: 'open', index: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedAt: Date, assignedToName: String,
  messages: { type: [msgSchema], default: [] },
  resolution: {
    outcome: String, refundAmount: Number,
    refundTo: { type: String, enum: ['buyer','farmer','split','none'] },
    notes: String, resolvedAt: Date,
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  slaDeadline: Date, escalatedAt: Date, closedAt: Date,
  tags: { type: [String], default: [] },
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true });

disputeSchema.pre('save', async function (next) {
  if (!this.disputeNumber) {
    const n = await mongoose.model('Dispute').countDocuments();
    this.disputeNumber = `DSP-${new Date().getFullYear()}-${String(n+1).padStart(5,'0')}`;
  }
  next();
});
disputeSchema.index({ initiator: 1, status: 1 });
disputeSchema.index({ assignedTo: 1, status: 1 });
disputeSchema.index({ status: 1, priority: 1 });

module.exports = mongoose.model('Dispute', disputeSchema);
