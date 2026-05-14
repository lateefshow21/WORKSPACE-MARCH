'use strict';
const mongoose = require('mongoose');

const kycDocSchema = new mongoose.Schema({
  type:          { type: String, required: true },
  number:        String,
  url:           String,
  status:        { type: String, enum: ['submitted','verified','rejected','expired'], default: 'submitted' },
  rejectedReason:String,
  verifiedAt:    Date,
}, { _id: true });

const kycSchema = new mongoose.Schema({
  user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName:      String,
  userEmail:     String,
  userRole:      { type: String, enum: ['farmer','buyer','transporter'], required: true },
  userPhone:     String,
  docs:          [kycDocSchema],
  riskScore:     { type: Number, default: 0, min: 0, max: 100 },
  status:        { type: String, enum: ['pending','under_review','approved','rejected','more_info_needed'], default: 'pending' },
  priority:      { type: String, enum: ['normal','high','urgent'], default: 'normal' },
  notes:         String,
  rejectionReason:    String,
  moreInfoNote:       String,
  assignedTo:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  assignedToName:     String,
  approvedAt:         Date,
  approvedBy:         { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedByName:     String,
  rejectedAt:         Date,
  rejectedBy:         { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectedByName:     String,
  reviewStartedAt:    Date,
}, { timestamps: true });

kycSchema.index({ user: 1 }, { unique: true });
kycSchema.index({ status: 1, priority: 1 });
kycSchema.index({ userRole: 1, status: 1 });

module.exports = mongoose.model('KYCApplication', kycSchema);
