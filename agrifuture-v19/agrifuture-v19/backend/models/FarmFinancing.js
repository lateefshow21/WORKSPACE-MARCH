const mongoose = require('mongoose');

const FarmFinancingSchema = new mongoose.Schema({
  farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm' },
  applicationType: {
    type: String,
    enum: ['crop_loan', 'equipment_finance', 'input_credit', 'working_capital', 'land_purchase', 'infrastructure', 'insurance', 'grant', 'subsidy'],
    required: true
  },
  lender: String,
  lenderType: { type: String, enum: ['commercial_bank', 'microfinance', 'government', 'cooperative', 'agri_fund', 'angel', 'crowdfund'] },
  // Application details
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  purpose: String,
  collateral: String,
  status: {
    type: String,
    enum: ['draft', 'submitted', 'under_review', 'approved', 'disbursed', 'rejected', 'withdrawn', 'repaying', 'closed'],
    default: 'draft'
  },
  applicationDate: String,
  approvalDate: String,
  disbursementDate: String,
  maturityDate: String,
  // Terms (if approved)
  approvedAmount: Number,
  interestRate: Number, // % per annum
  termMonths: Number,
  repaymentFrequency: { type: String, enum: ['weekly', 'biweekly', 'monthly', 'quarterly', 'seasonal', 'annual', 'bullet'] },
  graceMonths: Number,
  monthlyPayment: Number,
  totalRepayable: Number,
  totalInterest: Number,
  // Repayment tracking
  amountDisbursed: Number,
  amountRepaid: Number,
  amountOutstanding: Number,
  missedPayments: { type: Number, default: 0 },
  nextPaymentDate: String,
  nextPaymentAmount: Number,
  // Supporting documents
  documents: [{
    name: String,
    type: String,
    uploadDate: String,
    verified: Boolean,
  }],
  // Credit score
  creditScore: Number,
  creditScoreSource: String,
  // Notes
  rejectionReason: String,
  notes: String,
  assignedOfficer: String,
}, { timestamps: true });

module.exports = mongoose.model('FarmFinancing', FarmFinancingSchema);
