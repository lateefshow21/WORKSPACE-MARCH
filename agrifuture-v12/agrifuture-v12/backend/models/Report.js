const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ['financial', 'yield', 'compliance', 'carbon', 'inventory', 'pest', 'water', 'labour', 'equipment', 'custom', 'tax', 'audit'], required: true },
  period: { type: String, required: true },
  periodStart: Date,
  periodEnd: Date,
  generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  format: { type: String, enum: ['pdf', 'excel', 'csv', 'html'], default: 'pdf' },
  status: { type: String, enum: ['generating', 'ready', 'failed', 'scheduled'], default: 'generating' },
  fileUrl: String,
  fileSize: Number,
  pages: Number,
  includesFields: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Field' }],
  parameters: mongoose.Schema.Types.Mixed,
  scheduledFrequency: { type: String, enum: ['once', 'weekly', 'monthly', 'quarterly', 'annually'] },
  nextScheduledDate: Date,
  sharedWith: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  sharedViaEmail: [String],
  viewCount: { type: Number, default: 0 },
  downloadCount: { type: Number, default: 0 },
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('Report', ReportSchema);
