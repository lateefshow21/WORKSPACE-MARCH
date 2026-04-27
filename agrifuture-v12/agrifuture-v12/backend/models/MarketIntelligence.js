const mongoose = require('mongoose');

const PricePointSchema = new mongoose.Schema({
  date: String,
  price: Number,
  volume: Number,
  market: String,
}, { _id: false });

const MarketIntelligenceSchema = new mongoose.Schema({
  farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm' },
  commodity: { type: String, required: true }, // e.g. 'Rice', 'Maize'
  variety: String,
  unit: { type: String, default: 'kg' },
  // Current prices
  currentPrice: Number,
  previousPrice: Number,
  priceChange: Number,
  priceChangePct: Number,
  // Price history
  priceHistory: [PricePointSchema],
  // Markets
  markets: [{
    name: String,
    location: String,
    distance: Number, // km
    currentPrice: Number,
    trend: { type: String, enum: ['up', 'down', 'stable'] },
    demandLevel: { type: String, enum: ['high', 'medium', 'low'] },
    lastUpdated: String,
    contactName: String,
    contactPhone: String,
  }],
  // Demand signals
  demandForecast: {
    nextWeek: String,
    nextMonth: String,
    nextQuarter: String,
    confidence: Number,
  },
  // Supply signals
  regionalSupply: { type: String, enum: ['surplus', 'balanced', 'deficit'] },
  importPressure: Boolean,
  exportOpportunity: Boolean,
  // Alerts
  priceAlertThreshold: Number,
  priceAlertTriggered: Boolean,
  // AI insights
  aiSummary: String,
  tradingRecommendation: {
    type: String,
    enum: ['sell_now', 'hold', 'buy_input', 'forward_contract', 'watch'],
    default: 'watch'
  },
  recommendationReason: String,
  source: { type: String, default: 'internal' },
  lastUpdated: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('MarketIntelligence', MarketIntelligenceSchema);
