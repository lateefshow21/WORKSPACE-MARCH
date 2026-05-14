'use strict';
const mongoose = require('mongoose');

const payoutSchema = new mongoose.Schema({
  type:           { type: String, enum: ['farmer_payout','transporter_payout','refund','bonus'], required: true },
  recipient:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  recipientName:  { type: String, required: true },
  recipientRole:  { type: String, enum: ['farmer','transporter'] },
  bank:           String,
  accountNo:      String,
  accountName:    String,
  grossAmount:    { type: Number, required: true, min: 0 },
  platformFee:    { type: Number, default: 0 },
  netAmount:      { type: Number, required: true, min: 0 },
  currency:       { type: String, default: 'NGN' },
  orderRefs:      [String],
  shipmentRefs:   [String],
  orders:         [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }],
  shipments:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' }],
  status:         { type: String, enum: ['pending','processing','processed','on_hold','failed','cancelled'], default: 'pending' },
  dueDate:        Date,
  processedAt:    Date,
  processedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  processedByName:String,
  txRef:          String,
  method:         { type: String, enum: ['bank_transfer','paystack','flutterwave','ussd','cash'], default: 'bank_transfer' },
  holdReason:     String,
  heldAt:         Date,
  heldBy:         { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes:          String,
  period:         String, // e.g. "Oct 2024"
}, { timestamps: true });

payoutSchema.index({ recipient: 1, status: 1 });
payoutSchema.index({ status: 1, dueDate: 1 });
payoutSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Payout', payoutSchema);
