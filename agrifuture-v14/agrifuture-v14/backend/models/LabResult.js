const mongoose = require('mongoose');

const labResultSchema = new mongoose.Schema({
  farmId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:         { type: String, required: true, enum: ['Soil NPK','Soil pH & EC','Soil Micronutrients','Water Quality','Plant Tissue','Pesticide Residue','Heavy Metals','Organic Matter'] },
  fieldId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  fieldName:    { type: String },
  lab:          { type: String, required: true },
  sampleDate:   { type: String },
  receivedDate: { type: String },
  status:       { type: String, enum: ['pending','in_lab','completed','action_needed'], default: 'pending' },
  // Results
  nitrogen:     { type: Number },
  phosphorus:   { type: Number },
  potassium:    { type: Number },
  ph:           { type: Number },
  ec:           { type: Number },
  calcium:      { type: Number },
  magnesium:    { type: Number },
  organicMatter:{ type: Number },
  zinc:         { type: Number },
  iron:         { type: Number },
  // Custom results for other test types
  customResults:{ type: Map, of: Number },
  notes:        { type: String },
  labReport:    { type: String }, // file URL
  recommendations: [{ type: String }],
}, { timestamps: true });

labResultSchema.index({ farmId: 1, status: 1, createdAt: -1 });
labResultSchema.index({ fieldId: 1, createdAt: -1 });
module.exports = mongoose.model('LabResult', labResultSchema);
