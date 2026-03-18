const mongoose = require('mongoose');

const treatmentLogSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  product: String,
  dosage: String,
  method: String,
  appliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  cost: Number,
  effectiveness: { type: String, enum: ['very_effective', 'effective', 'partial', 'ineffective', 'unknown'] },
  nextApplicationDate: Date,
  notes: String,
});

const pestReportSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  type: { type: String, enum: ['pest', 'disease', 'weed', 'nutrient_deficiency', 'weather_damage', 'other'], default: 'pest' },
  pestName: { type: String, required: true },
  scientificName: String,
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  status: { type: String, enum: ['active', 'treating', 'monitoring', 'resolved', 'recurring'], default: 'active' },
  fieldName: String,
  fieldId: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  affectedArea: Number,
  affectedAreaUnit: { type: String, default: 'ha' },
  affectedAreaPct: Number,
  detectedDate: { type: Date, default: Date.now },
  resolvedDate: Date,
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  symptoms: String,
  causes: String,
  spreadRisk: { type: String, enum: ['none', 'low', 'medium', 'high'], default: 'low' },
  affectedCrop: String,
  estimatedCropLossPct: Number,
  estimatedLossValue: Number,
  treatment: String,
  recommendedProducts: [String],
  treatmentLogs: [treatmentLogSchema],
  quarantineRequired: { type: Boolean, default: false },
  externalReportFiled: { type: Boolean, default: false },
  photos: [String],
  notes: String,
  recurrenceCount: { type: Number, default: 0 },
  weatherAtDetection: {
    temp: Number, humidity: Number, rainfall: Number, wind: Number,
  },
}, { timestamps: true });

pestReportSchema.index({ severity: 1, status: 1 });
pestReportSchema.index({ fieldId: 1, createdAt: -1 });
pestReportSchema.index({ detectedDate: -1 });

pestReportSchema.virtual('daysSinceDetection').get(function () {
  return Math.floor((Date.now() - new Date(this.detectedDate)) / (1000 * 60 * 60 * 24));
});

pestReportSchema.virtual('treatmentCount').get(function () {
  return this.treatmentLogs?.length || 0;
});

module.exports = mongoose.model('PestReport', pestReportSchema);
