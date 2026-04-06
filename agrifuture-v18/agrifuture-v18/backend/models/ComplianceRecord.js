'use strict';
const mongoose = require('mongoose');

const complianceRecordSchema = new mongoose.Schema({
  farm: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recordType: { type: String, enum: ['certificate','incident','checklist'], required: true },
  // Certificate fields
  certType: { type: String, enum: ['pesticide_usage','water_permit','labor_law','land_use','food_safety','environmental','export_cert','organic_cert','insurance','tax','other'] },
  name: { type: String, required: true },
  issuer: String,
  referenceNo: String,
  regulatoryBody: String,
  issueDate: String,
  expiryDate: String,
  status: { type: String, enum: ['valid','expired','expiring_soon','pending','not_applicable'], default: 'pending' },
  renewalCost: { type: Number, default: 0 },
  // Incident fields
  incidentType: { type: String, enum: ['chemical_spill','worker_injury','water_contamination','crop_loss','equipment_accident','fire','theft','pest_outbreak','flood','other'] },
  severity: { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
  incidentDate: String,
  location: String,
  affectedArea: String,
  description: String,
  immediateAction: String,
  reportedBy: String,
  reportedToAuthorities: { type: Boolean, default: false },
  incidentStatus: { type: String, enum: ['open','investigating','resolved','closed'], default: 'open' },
  // Checklist fields
  dueDate: String,
  assignedTo: String,
  priority: { type: String, enum: ['low','normal','high','critical'], default: 'normal' },
  completed: { type: Boolean, default: false },
  completedAt: Date,
  notes: String,
}, { timestamps: true });

complianceRecordSchema.index({ farm: 1, recordType: 1, status: 1 });
complianceRecordSchema.index({ farm: 1, expiryDate: 1 });

module.exports = mongoose.model('ComplianceRecord', complianceRecordSchema);
