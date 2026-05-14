const mongoose = require('mongoose');

const IoTDeviceSchema = new mongoose.Schema({
  deviceId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['soil_sensor', 'weather_station', 'drone', 'irrigation_controller', 'livestock_tracker', 'water_meter', 'camera', 'gateway'], required: true },
  manufacturer: String,
  model: String,
  firmwareVersion: String,
  fieldId: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  location: {
    lat: Number, lng: Number, elevation: Number, description: String
  },
  connectivity: { type: String, enum: ['wifi', 'lora', 'cellular', 'zigbee', 'bluetooth', 'ethernet'], default: 'wifi' },
  batteryLevel: { type: Number, min: 0, max: 100 },
  signalStrength: Number,
  status: { type: String, enum: ['online', 'offline', 'maintenance', 'fault', 'calibrating'], default: 'online' },
  lastSeen: Date,
  lastReading: mongoose.Schema.Types.Mixed,
  calibrationDate: Date,
  nextMaintenanceDate: Date,
  alerts: [{ message: String, severity: String, timestamp: Date }],
  metadata: mongoose.Schema.Types.Mixed,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('IoTDevice', IoTDeviceSchema);
