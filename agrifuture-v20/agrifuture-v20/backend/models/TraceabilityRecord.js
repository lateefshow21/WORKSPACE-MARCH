const mongoose = require('mongoose');

const TraceabilityRecordSchema = new mongoose.Schema({
  farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm' },
  batchId: { type: String, required: true, unique: true },
  qrCode: String,
  barcode: String,
  // Product
  product: { type: String, required: true },
  variety: String,
  grade: String,
  quantity: Number,
  unit: String,
  packagingType: String,
  // Origin
  fieldId: String,
  fieldName: String,
  harvestDate: String,
  harvestMethod: { type: String, enum: ['mechanical', 'manual', 'mixed'] },
  harvesterId: String,
  // Processing
  processingDate: String,
  processingMethod: String,
  processingLocation: String,
  dryingMethod: String,
  moistureContent: Number,
  // Quality
  qualityGrade: String,
  qualityInspector: String,
  qualityDate: String,
  qualityNotes: String,
  certifications: [String], // e.g. ['Organic', 'GAP', 'ISO 22000']
  testResults: [{
    test: String,
    result: String,
    passed: Boolean,
    testedBy: String,
    date: String,
  }],
  // Chemical residue
  pesticideResidues: [{
    chemical: String,
    level: Number,
    unit: String,
    limit: Number,
    passed: Boolean,
  }],
  lastPesticideApplication: String,
  phiObserved: Boolean,
  // Storage
  storageLocation: String,
  storageStartDate: String,
  storageTemperature: Number,
  storageHumidity: Number,
  // Supply chain events
  events: [{
    eventType: { type: String, enum: ['harvested', 'processed', 'graded', 'packed', 'stored', 'transported', 'sold', 'delivered', 'recalled'] },
    date: String,
    location: String,
    actor: String,
    notes: String,
    gps: { lat: Number, lng: Number },
  }],
  // Customer
  buyer: String,
  buyerType: String,
  saleDate: String,
  salePrice: Number,
  deliveryDate: String,
  // Status
  status: { type: String, enum: ['active', 'sold', 'recalled', 'expired'], default: 'active' },
  recallReason: String,
  blockchain: {
    hash: String,
    network: String,
    txId: String,
    verified: Boolean,
  },
}, { timestamps: true });

module.exports = mongoose.model('TraceabilityRecord', TraceabilityRecordSchema);
