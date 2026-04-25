const mongoose = require('mongoose');

const ContractLineSchema = new mongoose.Schema({
  commodity: String,
  quantity: Number,
  unit: String,
  pricePerUnit: Number,
  totalValue: Number,
  deliveryDate: Date,
  qualityGrade: String,
  qualitySpecs: String,
});

const ContractSchema = new mongoose.Schema({
  contractNumber: { type: String, unique: true },
  type: { type: String, enum: ['forward_sale', 'purchase', 'service', 'offtake', 'input_supply', 'carbon_credit', 'lease', 'insurance'], required: true },
  title: { type: String, required: true },
  counterpartyName: { type: String, required: true },
  counterpartyType: { type: String, enum: ['buyer', 'supplier', 'processor', 'broker', 'insurer', 'bank', 'government', 'ngo'] },
  counterpartyContact: {
    name: String, phone: String, email: String, address: String
  },
  lines: [ContractLineSchema],
  totalValue: Number,
  currency: { type: String, default: 'NGN' },
  startDate: Date,
  endDate: Date,
  deliveryTerms: String,
  paymentTerms: String,
  status: { type: String, enum: ['draft', 'pending_signature', 'active', 'partially_fulfilled', 'fulfilled', 'expired', 'cancelled', 'disputed'], default: 'draft' },
  signedDate: Date,
  documentUrl: String,
  milestones: [{
    title: String, dueDate: Date, status: String, completedDate: Date, notes: String
  }],
  disputes: [{
    raisedDate: Date, description: String, status: String, resolvedDate: Date
  }],
  attachments: [{ name: String, url: String, uploadedAt: Date }],
  notes: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

ContractSchema.pre('save', function(next) {
  if (!this.contractNumber) {
    this.contractNumber = 'CNT-' + Date.now().toString(36).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Contract', ContractSchema);
