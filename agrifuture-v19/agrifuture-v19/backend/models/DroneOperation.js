const mongoose = require('mongoose');

const WaypointSchema = new mongoose.Schema({
  lat: Number,
  lng: Number,
  altitude: { type: Number, default: 30 },
  action: { type: String, enum: ['hover', 'spray', 'capture', 'scan', 'return'], default: 'hover' },
  duration: Number,
}, { _id: false });

const DroneOperationSchema = new mongoose.Schema({
  farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm' },
  droneId: { type: String, required: true },
  droneName: String,
  droneModel: { type: String, default: 'DJI Agras T40' },
  operationType: {
    type: String,
    enum: ['aerial_survey', 'crop_spraying', 'ndvi_mapping', 'irrigation_check', 'pest_scouting', 'seeding', 'thermal_imaging', 'livestock_monitoring'],
    required: true
  },
  fieldId: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  fieldName: String,
  fieldArea: Number, // hectares
  status: {
    type: String,
    enum: ['planned', 'pre_flight', 'in_flight', 'completed', 'aborted', 'maintenance'],
    default: 'planned'
  },
  scheduledDate: String,
  scheduledTime: String,
  startTime: Date,
  endTime: Date,
  flightDuration: Number, // minutes
  flightDistance: Number, // km
  altitude: { type: Number, default: 30 }, // meters
  speed: { type: Number, default: 8 }, // m/s
  coverage: Number, // percentage of field covered
  waypoints: [WaypointSchema],
  batteryStart: Number,
  batteryEnd: Number,
  // Spraying specific
  chemicalUsed: String,
  chemicalVolume: Number, // litres
  dilutionRate: String,
  areaSprayed: Number, // hectares
  // Survey specific
  imagesCapture: Number,
  gsdResolution: Number, // cm/pixel
  ndviMin: Number,
  ndviMax: Number,
  ndviAvg: Number,
  // Results
  findings: String,
  recommendations: [String],
  reportUrl: String,
  imageUrls: [String],
  // Pilot
  pilotId: String,
  pilotName: String,
  // Weather at flight time
  windSpeed: Number,
  windDirection: String,
  temperature: Number,
  humidity: Number,
  visibility: String,
  // Maintenance
  lastMaintenanceDate: String,
  nextMaintenanceDate: String,
  totalFlightHours: Number,
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('DroneOperation', DroneOperationSchema);
