const mongoose = require('mongoose');

const aiInsightSchema = new mongoose.Schema({
  farmId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:         { type: String, enum: ['critical','warning','info','success'], default: 'info' },
  module:       { type: String, required: true },
  title:        { type: String, required: true },
  message:      { type: String, required: true },
  confidence:   { type: Number, min: 0, max: 100, default: 80 },
  impact:       { type: String, enum: ['Low','Medium','High'], default: 'Medium' },
  action:       { type: String },
  actionUrl:    { type: String },
  sources:      [{ type: String }],
  acknowledged: { type: Boolean, default: false },
  dismissed:    { type: Boolean, default: false },
  expiresAt:    { type: Date },
  metadata:     { type: Object },
}, { timestamps: true });

aiInsightSchema.index({ farmId: 1, dismissed: 1, createdAt: -1 });
module.exports = mongoose.model('AIInsight', aiInsightSchema);
