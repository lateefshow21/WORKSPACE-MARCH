const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  week: { type: Number, required: true, min: 1 },
  daysFromPlanting: Number,
  name: { type: String, required: true },
  category: { type: String, enum: ['soil_prep', 'planting', 'fertilizing', 'irrigation', 'weeding', 'spraying', 'monitoring', 'harvesting', 'post_harvest', 'other'] },
  description: String,
  inputs: [{ item: String, quantity: Number, unit: String, cost: Number }],
  laborHours: Number,
  equipment: [String],
  notes: String,
  status: { type: String, enum: ['pending', 'in_progress', 'done', 'skipped'], default: 'pending' },
  completedAt: Date,
  completedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { _id: true });

const cropScheduleSchema = new mongoose.Schema({
  fieldName: { type: String, required: true },
  field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  crop: { type: String, required: true },
  variety: String,
  season: { type: String, enum: ['wet', 'dry', 'harmattan', 'early_wet', 'late_dry', 'year_round'] },
  year: Number,
  plantingDate: { type: Date, required: true },
  expectedHarvestDate: Date,
  durationDays: Number,
  plantingDensity: Number,
  seedingRate: Number,
  targetYield: Number,
  yieldUnit: { type: String, default: 'kg' },
  budget: {
    seeds: Number,
    fertilizer: Number,
    pesticide: Number,
    labor: Number,
    irrigation: Number,
    other: Number,
  },
  activities: [activitySchema],
  status: { type: String, enum: ['planned', 'active', 'completed', 'cancelled', 'failed'], default: 'planned' },
  notes: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

cropScheduleSchema.virtual('totalBudget').get(function() {
  if (!this.budget) return 0;
  return Object.values(this.budget).reduce((s, v) => s + (v || 0), 0);
});
cropScheduleSchema.virtual('completionPct').get(function() {
  if (!this.activities?.length) return 0;
  const done = this.activities.filter(a => a.status === 'done').length;
  return Math.round((done / this.activities.length) * 100);
});
cropScheduleSchema.virtual('weeksToHarvest').get(function() {
  if (!this.expectedHarvestDate) return null;
  const days = Math.ceil((this.expectedHarvestDate - new Date()) / (1000 * 60 * 60 * 24));
  return Math.max(0, Math.ceil(days / 7));
});

module.exports = mongoose.model('CropSchedule', cropScheduleSchema);
