const mongoose = require('mongoose');

const maintenanceLogSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  type: { type: String, enum: ['routine', 'repair', 'inspection', 'replacement', 'upgrade', 'emergency'] },
  description: { type: String, required: true },
  performedBy: String,
  vendor: String,
  cost: Number,
  partReplaced: String,
  partCost: Number,
  hoursAtService: Number,
  nextServiceDue: Date,
  nextServiceHours: Number,
  invoiceNumber: String,
  photos: [String],
  notes: String,
}, { timestamps: true });

const fuelLogSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  litres: Number,
  costPerLitre: Number,
  totalCost: Number,
  odometer: Number,
  location: String,
  attendant: String,
});

const equipmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ['tractor', 'harvester', 'irrigation_pump', 'sprayer', 'planter', 'cultivator', 'trailer', 'drone', 'generator', 'moisture_meter', 'soil_sampler', 'chainsaw', 'other'], required: true },
  status: { type: String, enum: ['operational', 'maintenance', 'repair', 'retired', 'on_loan'], default: 'operational' },
  model: String,
  manufacturer: String,
  year: Number,
  serialNumber: String,
  assetTag: String,
  qrCode: String,
  registrationNumber: String,
  purchaseDate: Date,
  purchasePrice: Number,
  purchaseVendor: String,
  currentValue: Number,
  depreciationRate: Number,
  insuredUntil: Date,
  insuranceProvider: String,
  insurancePolicyNumber: String,
  lastMaintenance: Date,
  nextMaintenance: Date,
  maintenanceIntervalDays: { type: Number, default: 90 },
  maintenanceIntervalHours: Number,
  hoursUsed: { type: Number, default: 0 },
  hoursAtLastService: Number,
  fuelType: { type: String, enum: ['diesel', 'petrol', 'electric', 'hybrid', 'lpg', 'none'] },
  fuelCapacity: Number,
  location: String,
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  associatedField: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  maintenanceLogs: [maintenanceLogSchema],
  fuelLogs: [fuelLogSchema],
  documents: [{ name: String, url: String, type: String }],
  photos: [String],
  specifications: mongoose.Schema.Types.Mixed,
  notes: String,
  tags: [String],
  isArchived: { type: Boolean, default: false },
}, { timestamps: true });

equipmentSchema.index({ status: 1 });
equipmentSchema.index({ nextMaintenance: 1 });
equipmentSchema.index({ type: 1 });

equipmentSchema.virtual('maintenanceOverdue').get(function () {
  if (!this.nextMaintenance) return false;
  return new Date(this.nextMaintenance) < new Date();
});

equipmentSchema.virtual('maintenanceDueSoon').get(function () {
  if (!this.nextMaintenance) return false;
  const days = (new Date(this.nextMaintenance) - new Date()) / (1000 * 60 * 60 * 24);
  return days <= 14 && days >= 0;
});

equipmentSchema.virtual('age').get(function () {
  if (!this.purchaseDate) return null;
  return Math.floor((Date.now() - new Date(this.purchaseDate)) / (365.25 * 24 * 60 * 60 * 1000));
});

equipmentSchema.virtual('currentDepreciatedValue').get(function () {
  if (!this.purchasePrice || !this.purchaseDate || !this.depreciationRate) return this.purchasePrice || 0;
  const years = this.age || 0;
  return Math.max(0, +(this.purchasePrice * Math.pow(1 - this.depreciationRate / 100, years)).toFixed(2));
});

module.exports = mongoose.model('Equipment', equipmentSchema);
