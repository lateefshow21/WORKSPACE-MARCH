const mongoose = require('mongoose');

const PrescriptionLineSchema = new mongoose.Schema({
  input: { type: String, required: true },
  inputType: { type: String, enum: ['fertilizer', 'pesticide', 'herbicide', 'fungicide', 'lime', 'organic', 'biological', 'seed', 'irrigation'] },
  rate: Number,
  unit: String,
  applicationMethod: String,
  timing: String,
  zone: String,
  estimatedCost: Number,
  notes: String,
});

const PrescriptionSchema = new mongoose.Schema({
  fieldId: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', required: true },
  labTestId: { type: mongoose.Schema.Types.ObjectId, ref: 'LabResult' },
  type: { type: String, enum: ['fertilizer', 'soil_amendment', 'pest_control', 'irrigation', 'planting', 'harvest'] },
  targetCrop: String,
  yieldTarget: Number,
  yieldUnit: String,
  generatedBy: { type: String, enum: ['ai', 'agronomist', 'manual'], default: 'ai' },
  agronomist: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  season: String,
  validFrom: Date,
  validTo: Date,
  status: { type: String, enum: ['draft', 'approved', 'active', 'partially_applied', 'completed', 'cancelled'], default: 'draft' },
  lines: [PrescriptionLineSchema],
  totalCost: Number,
  expectedROI: Number,
  applicationLogs: [{
    line: Number, appliedDate: Date, appliedBy: String, actualRate: Number, notes: String
  }],
  notes: String,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('Prescription', PrescriptionSchema);
