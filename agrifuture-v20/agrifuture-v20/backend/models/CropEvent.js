'use strict';
const mongoose = require('mongoose');

const cropEventSchema = new mongoose.Schema({
  farm: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  type: { type: String, enum: ['planting','irrigation','fertilization','spraying','harvesting','soil_test','maintenance','pruning','observation','other'], required: true },
  crop: String,
  fieldName: String,
  fieldId: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  date: { type: String, required: true },
  endDate: String,
  startTime: String,
  allDay: { type: Boolean, default: true },
  priority: { type: String, enum: ['low','normal','high','critical'], default: 'normal' },
  status: { type: String, enum: ['scheduled','in_progress','completed','cancelled','overdue'], default: 'scheduled' },
  assignedTo: String,
  recurring: { type: Boolean, default: false },
  recurrenceFreq: { type: String, enum: ['daily','weekly','bi-weekly','monthly'] },
  remindBefore: { type: Number, default: 1 }, // days
  completedAt: Date,
  notes: String,
  cost: { type: Number, default: 0 },
}, { timestamps: true });

cropEventSchema.index({ farm: 1, date: 1, type: 1 });
cropEventSchema.index({ farm: 1, fieldId: 1 });

module.exports = mongoose.model('CropEvent', cropEventSchema);
