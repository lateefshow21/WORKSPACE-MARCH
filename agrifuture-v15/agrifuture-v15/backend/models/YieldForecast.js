const mongoose = require('mongoose');

const yieldForecastSchema = new mongoose.Schema({
  farmId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fieldId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  fieldName:      { type: String },
  crop:           { type: String, required: true },
  season:         { type: String },
  area:           { type: Number, required: true },            // ha
  irrigationType: { type: String },
  soilPh:         { type: Number },
  fertilizer:     { type: String },
  // Prediction
  yieldPerHa:     { type: Number },                           // t/ha
  totalYield:     { type: Number },                           // tonnes
  revenuePerHa:   { type: Number },                           // USD
  totalRevenue:   { type: Number },                           // USD
  confidence:     { type: Number, min: 0, max: 100 },
  harvestDate:    { type: Date },
  scenario:       { type: String, enum: ['optimistic','base','pessimistic'], default: 'base' },
  risks:          [{ type: String }],
  actualYield:    { type: Number },                           // filled in after harvest
  accuracy:       { type: Number },                           // actual/predicted accuracy %
  modelVersion:   { type: String, default: 'v8.0' },
}, { timestamps: true });

yieldForecastSchema.index({ farmId: 1, createdAt: -1 });
module.exports = mongoose.model('YieldForecast', yieldForecastSchema);
