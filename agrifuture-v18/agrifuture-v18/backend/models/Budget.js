const mongoose = require('mongoose');

const budgetLineSchema = new mongoose.Schema({
  category: { type: String, required: true },
  subcategory: String,
  planned: { type: Number, required: true, min: 0 },
  actual: { type: Number, default: 0 },
  notes: String,
}, { _id: true });

const budgetSchema = new mongoose.Schema({
  name: { type: String, required: true },
  year: { type: Number, required: true },
  quarter: { type: Number, min: 1, max: 4 },
  month: { type: Number, min: 1, max: 12 },
  type: { type: String, enum: ['annual', 'quarterly', 'monthly', 'project'], default: 'annual' },
  currency: { type: String, default: 'USD' },
  incomeLines: [budgetLineSchema],
  expenseLines: [budgetLineSchema],
  contingencyPct: { type: Number, default: 5 },
  notes: String,
  status: { type: String, enum: ['draft', 'approved', 'active', 'closed'], default: 'draft' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

budgetSchema.virtual('totalPlannedIncome').get(function () {
  return this.incomeLines.reduce((s, l) => s + l.planned, 0);
});
budgetSchema.virtual('totalPlannedExpense').get(function () {
  return this.expenseLines.reduce((s, l) => s + l.planned, 0);
});
budgetSchema.virtual('plannedProfit').get(function () {
  return this.totalPlannedIncome - this.totalPlannedExpense;
});

module.exports = mongoose.model('Budget', budgetSchema);
