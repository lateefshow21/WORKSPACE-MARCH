'use strict';
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderRole:   { type: String, enum: ['farmer','buyer','transporter','admin'], required: true },
  senderName:   String,
  message:      { type: String, required: true, maxlength: 5000 },
  attachments:  [{ name: String, url: String, type: String }],
  isInternal:   { type: Boolean, default: false }, // admin-only notes
  readBy:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt:    { type: Date, default: Date.now },
}, { _id: true });

const disputeSchema = new mongoose.Schema({
  disputeNumber: { type: String, unique: true },

  // Parties
  raisedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  raisedByRole: { type: String, enum: ['farmer','buyer','transporter','admin'] },
  against:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  againstRole: { type: String, enum: ['farmer','buyer','transporter','admin'] },
  assignedTo:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // admin handler

  // Context
  order:       { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
  shipment:    { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment', default: null },

  // Dispute details
  type:        { type: String, required: true, enum: ['quality','quantity','payment','delivery','damage','fraud','misrepresentation','contract','other'] },
  title:       { type: String, required: true, maxlength: 300 },
  description: { type: String, required: true, maxlength: 5000 },
  evidence:    [{ name: String, url: String, uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, uploadedAt: Date }],

  // Financial claim
  claimedAmount:  { type: Number, default: 0 },
  resolvedAmount: { type: Number, default: 0 },
  currency:       { type: String, default: 'NGN' },

  // Status & priority
  status:    { type: String, enum: ['open','under_review','awaiting_evidence','arbitration','resolved','closed','withdrawn'], default: 'open' },
  priority:  { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
  resolution: { type: String, maxlength: 5000 },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: Date,
  resolutionType: { type: String, enum: ['refund','partial_refund','replacement','dismissed','mediated','other'] },

  // Message thread
  messages:   [messageSchema],
  lastMessage: Date,

  // SLA tracking
  dueBy:       Date,
  escalatedAt: Date,
  closedAt:    Date,

  // Internal admin notes
  adminNotes: String,
  tags:       [String],
}, { timestamps: true });

disputeSchema.index({ raisedBy: 1, status: 1 });
disputeSchema.index({ against: 1, status: 1 });
disputeSchema.index({ assignedTo: 1, status: 1 });
disputeSchema.index({ status: 1, priority: -1, createdAt: -1 });
disputeSchema.index({ order: 1 });
disputeSchema.index({ disputeNumber: 1 }, { unique: true, sparse: true });

disputeSchema.pre('validate', async function(next) {
  if (!this.disputeNumber) {
    const count = await this.constructor.countDocuments();
    this.disputeNumber = `DSP-${Date.now().toString().slice(-6)}-${String(count + 1).padStart(4,'0')}`;
  }
  // Set SLA based on priority
  if (this.isNew) {
    const hoursMap = { critical: 4, high: 24, medium: 72, low: 168 };
    const hrs = hoursMap[this.priority] || 72;
    this.dueBy = new Date(Date.now() + hrs * 3600000);
  }
  next();
});

module.exports = mongoose.model('Dispute', disputeSchema);
