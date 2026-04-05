const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema({
  name: String,
  url: String,
  size: Number,
  type: String,
  uploadedAt: { type: Date, default: Date.now },
}, { _id: false });

const financialSchema = new mongoose.Schema({
  type: { type: String, enum: ['income', 'expense'], required: true },
  category: { type: String, required: true },
  subcategory: String,
  description: { type: String, required: true, trim: true, maxlength: 500 },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'USD', uppercase: true },
  exchangeRate: { type: Number, default: 1 },
  amountUSD: Number,
  date: { type: Date, required: true, default: Date.now },
  vendor: String,
  vendorContact: String,
  invoiceNumber: String,
  purchaseOrderNumber: String,
  fieldName: String,
  fieldId: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  projectCode: String,
  costCenter: String,
  paymentMethod: { type: String, enum: ['cash', 'bank_transfer', 'card', 'cheque', 'mobile_money', 'crypto', 'barter'], default: 'cash' },
  paymentStatus: { type: String, enum: ['paid', 'pending', 'overdue', 'cancelled', 'partially_paid'], default: 'paid' },
  paidAt: Date,
  dueDate: Date,
  partialPayments: [{
    amount: Number, date: Date, method: String, reference: String,
  }],
  taxRate: { type: Number, default: 0, min: 0, max: 100 },
  taxAmount: Number,
  discountAmount: { type: Number, default: 0 },
  shippingAmount: { type: Number, default: 0 },
  isRecurring: { type: Boolean, default: false },
  recurringPattern: {
    frequency: { type: String, enum: ['weekly', 'monthly', 'quarterly', 'annually'] },
    nextDate: Date,
    endsAt: Date,
  },
  budgetId: String,
  budgetCategory: String,
  isCapitalExpenditure: { type: Boolean, default: false },
  depreciationYears: Number,
  attachments: [attachmentSchema],
  notes: String,
  tags: [String],
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isDeleted: { type: Boolean, default: false },
  deletedAt: Date,
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

financialSchema.index({ type: 1, date: -1 });
financialSchema.index({ paymentStatus: 1, dueDate: 1 });
financialSchema.index({ fieldId: 1, date: -1 });
financialSchema.index({ category: 1, type: 1 });
financialSchema.index({ isDeleted: 1, date: -1 });

financialSchema.virtual('netAmount').get(function () {
  return this.amount - (this.taxAmount || 0) - (this.discountAmount || 0);
});

financialSchema.virtual('isOverdue').get(function () {
  return this.paymentStatus === 'pending' && this.dueDate && this.dueDate < new Date();
});

financialSchema.pre('save', function (next) {
  if (this.taxRate && this.amount) this.taxAmount = +(this.amount * this.taxRate / 100).toFixed(2);
  if (this.currency !== 'USD' && this.exchangeRate) this.amountUSD = +(this.amount / this.exchangeRate).toFixed(2);
  next();
});

module.exports = mongoose.model('Financial', financialSchema);
