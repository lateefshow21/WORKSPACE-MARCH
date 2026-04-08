const mongoose = require('mongoose');
const weatherRecordSchema = new mongoose.Schema({
  farm: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true },
  date: { type: Date, required: true },
  source: { type: String, enum: ['openweathermap','manual','sensor','darksky'], default: 'openweathermap' },
  temp: { high: Number, low: Number, avg: Number },
  humidity: { avg: Number, max: Number },
  rainfall: { type: Number, default: 0 },
  windSpeed: Number,
  windDirection: String,
  sunshine: Number,
  uvIndex: Number,
  pressure: Number,
  evapotranspiration: Number,
  soilMoistureIndex: Number,
  growingDegreeDays: Number,
  condition: String,
  alerts: [{ type: String, severity: String, message: String }],
  agriMetrics: {
    pesticideSprayWindow: Boolean,
    irrigationRecommendation: String,
    frostRisk: Number,
    heatStressRisk: Number,
  }
}, { timestamps: true });
weatherRecordSchema.index({ farm: 1, date: -1 });
module.exports = mongoose.models.WeatherRecord || mongoose.model('WeatherRecord', weatherRecordSchema);
