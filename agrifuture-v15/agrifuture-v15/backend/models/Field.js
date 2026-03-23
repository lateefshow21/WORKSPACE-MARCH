const mongoose = require('mongoose');

const gpsCoordSchema = new mongoose.Schema({
  lat: Number, lng: Number,
}, { _id: false });

const boundarySchema = new mongoose.Schema({
  type: { type: String, enum: ['Polygon'], default: 'Polygon' },
  coordinates: [[[Number]]],
}, { _id: false });

const sensorReadingSchema = new mongoose.Schema({
  sensorId: String,
  type: { type: String, enum: ['soil_moisture', 'soil_temp', 'ph', 'ec', 'salinity', 'light', 'humidity', 'air_temp', 'co2'] },
  value: Number,
  unit: String,
  timestamp: { type: Date, default: Date.now },
  batteryLevel: Number,
  signalStrength: Number,
  isAlert: { type: Boolean, default: false },
  alertThreshold: Number,
});

const inspectionSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  inspector: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  healthScore: { type: Number, min: 0, max: 100 },
  soilMoisture: Number,
  pestRisk: { type: String, enum: ['none', 'low', 'medium', 'high', 'critical'], default: 'low' },
  notes: String,
  photos: [String],
  recommendations: [String],
});

const yieldHistorySchema = new mongoose.Schema({
  season: String,
  year: Number,
  crop: String,
  quantity: Number,
  unit: { type: String, default: 'kg' },
  quality: String,
  revenue: Number,
  marketPrice: Number,
  notes: String,
});

const irrigationScheduleSchema = new mongoose.Schema({
  name: String,
  type: { type: String, enum: ['drip', 'sprinkler', 'flood', 'manual', 'none'], default: 'drip' },
  days: [{ type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] }],
  startTime: String,
  duration: Number,
  amount: Number,
  isActive: { type: Boolean, default: true },
  autoAdjust: { type: Boolean, default: false },
});

const fieldSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  size: { type: Number, required: true, min: 0 },
  sizeUnit: { type: String, enum: ['ha', 'acres', 'm2'], default: 'ha' },
  status: { type: String, enum: ['active', 'fallow', 'preparing', 'harvested', 'resting', 'leased'], default: 'active' },
  location: String,
  address: String,
  region: String,
  gpsCenter: gpsCoordSchema,
  boundary: boundarySchema,
  soilType: { type: String, enum: ['clay', 'sandy', 'loam', 'silt', 'peat', 'chalk', 'mixed'], default: 'loam' },
  soilPH: { type: Number, min: 0, max: 14 },
  currentCrop: String,
  previousCrop: String,
  nextPlannedCrop: String,
  plantedDate: Date,
  expectedHarvestDate: Date,
  irrigationType: { type: String, enum: ['drip', 'sprinkler', 'flood', 'manual', 'none'], default: 'drip' },
  irrigationSchedules: [irrigationScheduleSchema],
  dailyWaterLimitLitres: { type: Number, default: 1500 },
  waterUsageToday: { type: Number, default: 0 },
  waterUsageMonth: { type: Number, default: 0 },
  healthScore: { type: Number, min: 0, max: 100, default: 75 },
  pestRisk: { type: String, enum: ['none', 'low', 'medium', 'high', 'critical'], default: 'low' },
  inspectionHistory: [inspectionSchema],
  sensorReadings: [sensorReadingSchema],
  yieldHistory: [yieldHistorySchema],
  tags: [String],
  certifications: [{ name: String, issuer: String, validUntil: Date }],
  assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  supervisor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: String,
  photos: [String],
  grid: { type: [[String]], default: () => Array(5).fill(null).map(() => Array(4).fill('empty')) },
  isArchived: { type: Boolean, default: false },
  archivedAt: Date,
  archivedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

fieldSchema.index({ code: 1 });
fieldSchema.index({ status: 1, isArchived: 1 });
fieldSchema.index({ 'gpsCenter.lat': 1, 'gpsCenter.lng': 1 });

fieldSchema.virtual('healthStatus').get(function () {
  if (this.healthScore >= 80) return 'excellent';
  if (this.healthScore >= 60) return 'good';
  if (this.healthScore >= 40) return 'fair';
  return 'poor';
});

fieldSchema.virtual('waterUsagePct').get(function () {
  if (!this.dailyWaterLimitLitres) return 0;
  return Math.round((this.waterUsageToday / this.dailyWaterLimitLitres) * 100);
});

fieldSchema.virtual('daysToHarvest').get(function () {
  if (!this.expectedHarvestDate) return null;
  return Math.ceil((new Date(this.expectedHarvestDate) - new Date()) / (1000 * 60 * 60 * 24));
});

module.exports = mongoose.model('Field', fieldSchema);
