'use strict';
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  description: { type: String, required: true },
  qty: { type: Number, required: true, min: 0 },
  unit: { type: String, default: 'kg' },
  unitPrice: { type: Number, default: 0, min: 0 },
  total: { type: Number, default: 0 },
}, { _id: false });

const supplyOrderSchema = new mongoose.Schema({
  farm: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  supplierName: { type: String, required: true },
  orderDate: { type: String, required: true },
  expectedDelivery: String,
  actualDelivery: String,
  status: { type: String, enum: ['pending','confirmed','processing','shipped','in_transit','delivered','cancelled','returned'], default: 'pending' },
  items: [orderItemSchema],
  total: { type: Number, default: 0 },
  transportMode: { type: String, enum: ['road','rail','air','sea'], default: 'road' },
  trackingNo: String,
  deliveryAddress: String,
  notes: String,
  attachments: [String],
  approvedBy: String,
  invoiceNo: String,
}, { timestamps: true });

supplyOrderSchema.pre('save', function(next) {
  this.total = this.items.reduce((s, i) => s + (i.qty * i.unitPrice), 0);
  this.items.forEach(i => { i.total = i.qty * i.unitPrice; });
  next();
});

supplyOrderSchema.index({ farm: 1, status: 1, orderDate: -1 });

module.exports = mongoose.model('SupplyOrder', supplyOrderSchema);
