'use strict';
const mongoose = require('mongoose');

const weightHistorySchema = new mongoose.Schema({
  date: { type: String, required: true },
  weight: { type: Number, required: true },
  notes: String,
}, { _id: false });

const vetVisitSchema = new mongoose.Schema({
  type: { type: String, enum: ['checkup','treatment','surgery','emergency','vaccination','pregnancy_check','other'], default: 'checkup' },
  date: { type: String, required: true },
  vet: String,
  diagnosis: String,
  treatment: String,
  cost: { type: Number, default: 0 },
  nextVisit: String,
  notes: String,
});

const vaccinationSchema = new mongoose.Schema({
  vaccine: { type: String, required: true },
  date: { type: String, required: true },
  nextDue: String,
  batchNo: String,
  vet: String,
  notes: String,
});

const livestockSchema = new mongoose.Schema({
  farm: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tagId: { type: String, required: true, trim: true },
  name: { type: String, trim: true },
  species: { type: String, enum: ['Cattle','Goat','Sheep','Pig','Poultry','Duck','Turkey','Rabbit','Other'], required: true },
  breed: String,
  sex: { type: String, enum: ['Male','Female','Unknown'], default: 'Female' },
  dob: String,
  weight: { type: Number, default: 0 },
  healthStatus: { type: String, enum: ['healthy','sick','recovering','quarantine','pregnant','deceased'], default: 'healthy' },
  purpose: { type: String, enum: ['dairy','beef','breeding','wool','eggs','mixed','other'], default: 'beef' },
  paddock: String,
  dam: String,   // mother tag ID
  sire: String,  // father tag ID
  purchaseDate: String,
  purchasePrice: { type: Number, default: 0 },
  lastVetCheck: String,
  weightHistory: [weightHistorySchema],
  vetHistory: [vetVisitSchema],
  vaccinations: [vaccinationSchema],
  notes: String,
  active: { type: Boolean, default: true },
}, { timestamps: true });

livestockSchema.index({ farm: 1, tagId: 1 }, { unique: true });
livestockSchema.index({ farm: 1, species: 1, healthStatus: 1 });

module.exports = mongoose.model('Livestock', livestockSchema);
