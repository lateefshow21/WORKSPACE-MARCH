const mongoose = require('mongoose');

const orderLineSchema = new mongoose.Schema({
  crop: { type: String, required: true },
  variety: String,
  quantity: { type: Number, required: true },
  unit: String,
  pricePerUnit: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  subtotal: Number,
  fieldSource: String,
  harvestRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Harvest' },
  qualityGrade: String,
}, { _id: true });

const salesOrderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  buyer: {
    name: { type: String, required: true },
    company: String,
    email: String,
    phone: String,
    address: String,
    city: String,
    country: { type: String, default: 'Nigeria' },
    verified: { type: Boolean, default: false },
    creditRating: { type: String, enum: ['A', 'B', 'C', 'D', 'unrated'], default: 'unrated' },
  },
  lines: [orderLineSchema],
  subtotal: Number,
  taxPct: { type: Number, default: 7.5 },
  taxAmount: Number,
  discountAmount: { type: Number, default: 0 },
  totalAmount: Number,
  currency: { type: String, default: 'NGN' },
  status: { type: String, enum: ['draft', 'confirmed', 'processing', 'ready', 'shipped', 'delivered', 'cancelled', 'dispute'], default: 'draft' },
  paymentStatus: { type: String, enum: ['unpaid', 'partial', 'paid', 'overdue', 'refunded'], default: 'unpaid' },
  paymentTerms: String,
  paymentDueDate: Date,
  deliveryType: { type: String, enum: ['pickup', 'delivery', 'third_party'] },
  deliveryAddress: String,
  deliveryDate: Date,
  deliveredAt: Date,
  transportCost: Number,
  transportProvider: String,
  notes: String,
  internalNotes: String,
  attachments: [String],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

salesOrderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    this.orderNumber = `SO-${Date.now().toString(36).toUpperCase()}`;
  }
  this.subtotal = this.lines.reduce((s, l) => s + (l.quantity * l.pricePerUnit * (1 - (l.discount || 0) / 100)), 0);
  this.taxAmount = this.subtotal * (this.taxPct / 100);
  this.totalAmount = this.subtotal + this.taxAmount - (this.discountAmount || 0);
  next();
});

salesOrderSchema.virtual('isOverdue').get(function() {
  return this.paymentDueDate && this.paymentDueDate < new Date() && this.paymentStatus !== 'paid';
});

module.exports = mongoose.model('SalesOrder', salesOrderSchema);
