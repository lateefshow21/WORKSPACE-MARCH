const mongoose = require('mongoose');

const movementSchema = new mongoose.Schema({
  type: { type: String, enum: ['restock', 'dispense', 'adjustment', 'waste', 'transfer'], required: true },
  quantity: { type: Number, required: true },
  previousQty: Number,
  newQty: Number,
  cost: Number,
  fieldName: String,
  purpose: String,
  supplier: String,
  batchNumber: String,
  invoiceNumber: String,
  notes: String,
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: { type: Date, default: Date.now },
}, { _id: true });

const inventorySchema = new mongoose.Schema({
  category: { type: String, enum: ['seed', 'fertilizer', 'pesticide', 'herbicide', 'fungicide', 'tool', 'fuel', 'packaging', 'other'], required: true },
  name: { type: String, required: true, trim: true },
  brand: { type: String, trim: true },
  sku: { type: String, unique: true, sparse: true },
  unit: { type: String, required: true },
  quantity: { type: Number, default: 0, min: 0 },
  minStock: { type: Number, default: 0 },
  reorderPoint: { type: Number, default: 0 },
  maxStock: Number,
  cost: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' },
  supplier: String,
  supplierContact: String,
  location: { type: String, default: 'Main Warehouse' },
  storageConditions: String,
  expiryDate: Date,
  batchNumber: String,
  activeIngredient: String,
  concentration: String,
  cropCompatibility: [String],
  withholding: { period: Number, unit: { type: String, default: 'days' } },
  isHazardous: { type: Boolean, default: false },
  safetyNotes: String,
  movementHistory: [movementSchema],
  photos: [String],
  isActive: { type: Boolean, default: true },
  tags: [String],
  farm: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastRestocked: Date,
  lastUsed: Date,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

inventorySchema.virtual('totalValue').get(function() {
  return this.quantity * this.cost;
});
inventorySchema.virtual('stockStatus').get(function() {
  if (this.quantity <= this.minStock) return 'critical';
  if (this.quantity <= this.reorderPoint) return 'low';
  if (this.maxStock && this.quantity >= this.maxStock) return 'overstocked';
  return 'ok';
});
inventorySchema.virtual('daysUntilExpiry').get(function() {
  if (!this.expiryDate) return null;
  return Math.ceil((this.expiryDate - new Date()) / (1000 * 60 * 60 * 24));
});

inventorySchema.index({ category: 1, isActive: 1 });
inventorySchema.index({ quantity: 1, reorderPoint: 1 });
inventorySchema.index({ expiryDate: 1 });

module.exports = mongoose.model('Inventory', inventorySchema);
