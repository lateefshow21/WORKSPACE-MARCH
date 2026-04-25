const mongoose = require('mongoose');

const CarbonCreditSchema = new mongoose.Schema({
  farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm' },
  // Carbon accounting
  reportingPeriod: String, // e.g. "2023-Q4"
  periodStart: String,
  periodEnd: String,
  // Emissions (tCO2e)
  emissionsLand: Number,
  emissionsLivestock: Number,
  emissionsFertilizer: Number,
  emissionsFuel: Number,
  emissionsElectricity: Number,
  emissionsTransport: Number,
  totalEmissions: Number,
  // Sequestration (tCO2e)
  sequestrationSoil: Number,
  sequestrationTrees: Number,
  sequestrationCropResidues: Number,
  sequestrationBiochar: Number,
  totalSequestration: Number,
  // Net position
  netEmissions: Number, // positive = net emitter, negative = net sink
  creditsEarned: Number, // in tCO2e
  creditsRetired: Number,
  creditsAvailable: Number,
  // Valuation
  pricePerCredit: { type: Number, default: 15 }, // USD per tCO2e
  totalValue: Number,
  // Certification
  standard: { type: String, enum: ['VCS', 'Gold_Standard', 'CAR', 'ACR', 'CDM', 'internal'], default: 'internal' },
  certificationStatus: { type: String, enum: ['pending', 'verified', 'certified', 'retired'], default: 'pending' },
  verifier: String,
  serialNumber: String,
  registryLink: String,
  // Practices tracked
  practices: [{
    name: String,
    category: String,
    emissionReduction: Number,
    fieldId: String,
    fieldName: String,
    area: Number,
    verified: Boolean,
  }],
  // Targets
  reductionTarget: Number, // % reduction from baseline
  baselineEmissions: Number,
  currentProgress: Number,
  // Marketplace
  listedForSale: { type: Boolean, default: false },
  askingPrice: Number,
  buyer: String,
  saleDate: String,
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('CarbonCredit', CarbonCreditSchema);
