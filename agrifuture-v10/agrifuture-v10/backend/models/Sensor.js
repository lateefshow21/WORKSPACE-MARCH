const mongoose = require('mongoose');
const readingSchema = new mongoose.Schema({
  value: { type: Number, required: true },
  unit: String,
  quality: { type: String, enum: ['good','moderate','poor','error'], default: 'good' },
  timestamp: { type: Date, default: Date.now }
}, { _id: false });

const sensorSchema = new mongoose.Schema({
  farm: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true },
  field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  name: { type: String, required: true, trim: true },
  serialNumber: { type: String, unique: true, sparse: true },
  type: { type: String, required: true, enum: ['soil_moisture','soil_temp','air_temp','humidity','rain_gauge','leaf_wetness','soil_ec','co2','solar_radiation','wind_speed','wind_direction','pressure','ndvi'] },
  location: { type: String, trim: true },
  coordinates: { lat: Number, lng: Number },
  status: { type: String, enum: ['online','offline','error','calibrating','maintenance'], default: 'online' },
  battery: { type: Number, min: 0, max: 100, default: 100 },
  firmware: String,
  calibratedAt: Date,
  calibrationOffset: { type: Number, default: 0 },
  alertThreshold: { min: Number, max: Number },
  readings: { type: [readingSchema], default: [] },
  lastReading: { value: Number, unit: String, timestamp: Date },
  dataRetentionDays: { type: Number, default: 90 },
  installedAt: Date,
  notes: String,
}, { timestamps: true });

sensorSchema.index({ farm: 1, field: 1, type: 1 });
sensorSchema.index({ status: 1 });

module.exports = mongoose.models.Sensor || mongoose.model('Sensor', sensorSchema);
