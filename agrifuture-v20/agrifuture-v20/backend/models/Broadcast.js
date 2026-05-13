'use strict';
const mongoose = require('mongoose');

const broadcastSchema = new mongoose.Schema({
  title:         { type: String, required: true, maxlength: 300 },
  message:       { type: String, required: true, maxlength: 5000 },
  targetRoles:   { type: [String], enum: ['farmer','buyer','transporter','admin'], default: ['farmer','buyer','transporter'] },
  channel:       { type: String, enum: ['email','sms','push','in_app','whatsapp'], required: true },
  status:        { type: String, enum: ['draft','scheduled','sending','sent','failed'], default: 'draft' },
  scheduledFor:  Date,
  sentAt:        Date,
  recipients:    { type: Number, default: 0 },
  delivered:     { type: Number, default: 0 },
  openRate:      { type: Number, default: 0 },
  createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdByName: String,
  tags:          [String],
  isSystemMessage: { type: Boolean, default: false },
}, { timestamps: true });

broadcastSchema.index({ status: 1, createdAt: -1 });
broadcastSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Broadcast', broadcastSchema);
