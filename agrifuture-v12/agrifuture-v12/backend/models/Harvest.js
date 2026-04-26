const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  grade: String,
  quantity: Number,
  pricePerUnit: Number,
}, { _id: false });

const harvestSchema = new mongoose.Schema({
  crop: { type: String, required: true },
  variety: String,
  fieldName: String,
  fieldId: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  quantity: { type: Number, required: true, min: 0 },
  unit: { type: String, default: 'kg' },
  harvestDate: { type: Date, required: true },
  plannedDate: Date,
  status: { type: String, enum: ['planned', 'in_progress', 'completed', 'cancelled', 'partial'], default: 'planned' },
  quality: { type: String, enum: ['premium', 'excellent', 'good', 'fair', 'poor', 'rejected'], default: 'good' },
  moistureContent: Number,
  gradeBreakdown: [gradeSchema],
  marketPrice: Number,
  actualRevenue: Number,
  buyer: String,
  buyerContact: String,
  storageLocation: String,
  storageConditions: String,
  transportMethod: String,
  laborCount: Number,
  laborCostPerDay: Number,
  machineryUsed: [String],
  weatherConditions: String,
  yieldPerHectare: Number,
  targetYieldPerHectare: Number,
  photos: [String],
  certificationUsed: String,
  lossAmount: Number,
  lossReason: String,
  notes: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  completedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

harvestSchema.index({ harvestDate: -1 });
harvestSchema.index({ crop: 1, status: 1 });
harvestSchema.index({ fieldId: 1 });

harvestSchema.virtual('totalRevenue').get(function () {
  return this.actualRevenue || (this.quantity * (this.marketPrice || 0));
});

harvestSchema.virtual('yieldEfficiency').get(function () {
  if (!this.targetYieldPerHectare || !this.yieldPerHectare) return null;
  return +((this.yieldPerHectare / this.targetYieldPerHectare) * 100).toFixed(1);
});

harvestSchema.virtual('daysDiff').get(function () {
  if (!this.plannedDate || !this.harvestDate) return null;
  return Math.round((new Date(this.harvestDate) - new Date(this.plannedDate)) / (1000 * 60 * 60 * 24));
});

module.exports = mongoose.model('Harvest', harvestSchema);
