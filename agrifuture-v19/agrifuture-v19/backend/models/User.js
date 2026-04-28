'use strict';
/**
 * User Model — v18 Platinum Edition
 * Covers: farmer · buyer · transporter · admin
 * All embedded profiles, security fields, indexes, virtuals
 */
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

/* ── Sub-schemas ─────────────────────────────────────────────── */
const bankSchema = new mongoose.Schema({
  bankName: String, accountNumber: String,
  accountName: String, bankCode: String, bvn: { type: String, select: false },
}, { _id: false });

const farmerProfileSchema = new mongoose.Schema({
  farmName: String, farmSize: { type: Number, min: 0 }, farmSizeUnit: { type: String, default: 'ha' },
  farmLocation: String, farmState: String,
  farmCoordinates: { lat: Number, lng: Number },
  farmType: { type: [String], default: [] },
  primaryCrops: { type: [String], default: [] },
  certifications: { type: [String], default: [] },
  farmingMethod: { type: String, enum: ['conventional','organic','integrated','precision','agroforestry'], default: 'conventional' },
  yearsExperience: { type: Number, default: 0, min: 0 },
  registrationNo: String,
  bankDetails: { type: bankSchema, default: () => ({}) },
  verified: { type: Boolean, default: false },
  verifiedAt: Date, verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalSales: { type: Number, default: 0, min: 0 },
  totalRevenue: { type: Number, default: 0, min: 0 },
  totalReviews: { type: Number, default: 0, min: 0 },
  bio: { type: String, maxlength: 1000 },
  farmPhotos: { type: [String], default: [] },
  sustainabilityScore: { type: Number, default: 0, min: 0, max: 100 },
  insuranceProvider: String, insuranceExpiry: Date,
  nafdacNo: String, sonCertNo: String,
}, { _id: false });

const buyerProfileSchema = new mongoose.Schema({
  companyName: String, companyType: {
    type: String,
    enum: ['retailer','wholesaler','processor','exporter','restaurant','individual','ngo','supermarket','hotel'],
    default: 'wholesaler',
  },
  businessAddress: String, businessState: String,
  cacNumber: String, taxId: String,
  preferredProducts: { type: [String], default: [] },
  preferredCertifications: { type: [String], default: [] },
  volumeRequirement: { type: String, enum: ['small','medium','large','bulk','enterprise'], default: 'medium' },
  paymentPreference: { type: String, enum: ['advance','on_delivery','net14','net30','lc','escrow'], default: 'on_delivery' },
  deliveryZones: { type: [String], default: [] },
  verified: { type: Boolean, default: false },
  verifiedAt: Date, verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  creditLimit: { type: Number, default: 0, min: 0 },
  creditScore: { type: Number, default: 0, min: 0, max: 100 },
  creditUsed: { type: Number, default: 0, min: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalOrders: { type: Number, default: 0, min: 0 },
  totalSpent: { type: Number, default: 0, min: 0 },
  bankDetails: { type: bankSchema, default: () => ({}) },
  bio: { type: String, maxlength: 1000 },
  logo: String, website: String,
  annualPurchaseVolume: { type: Number, default: 0 },
}, { _id: false });

const transporterProfileSchema = new mongoose.Schema({
  companyName: String,
  operationType: { type: String, enum: ['owner_driver','fleet_owner','logistics_company','courier'], default: 'owner_driver' },
  vehicleTypes: { type: [String], default: [] },
  totalVehicles: { type: Number, default: 1, min: 0 },
  operatingStates: { type: [String], default: [] },
  hasRefrigeration: { type: Boolean, default: false },
  maxLoadCapacity: { type: Number, default: 0, min: 0 },
  baseLocation: String, baseState: String,
  licenseNumber: String, licenseExpiry: Date,
  bankDetails: { type: bankSchema, default: () => ({}) },
  verified: { type: Boolean, default: false },
  verifiedAt: Date, verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalDeliveries: { type: Number, default: 0, min: 0 },
  totalRevenue: { type: Number, default: 0, min: 0 },
  totalReviews: { type: Number, default: 0, min: 0 },
  completionRate: { type: Number, default: 0, min: 0, max: 100 },
  onTimeRate: { type: Number, default: 0, min: 0, max: 100 },
  bio: { type: String, maxlength: 1000 },
  insuranceProvider: String, insurancePolicyNo: String, insuranceExpiry: Date,
}, { _id: false });

const adminProfileSchema = new mongoose.Schema({
  department: String,
  adminLevel: { type: String, enum: ['super','senior','junior','support'], default: 'junior' },
  permissions: { type: [String], default: [] },
  canApproveKYC: { type: Boolean, default: true },
  canManagePayouts: { type: Boolean, default: true },
  canConfigPlatform: { type: Boolean, default: false },
  canManageAdmins: { type: Boolean, default: false },
  lastActiveAt: Date,
}, { _id: false });

/* ── Main Schema ─────────────────────────────────────────────── */
const userSchema = new mongoose.Schema({
  name:     { type: String, required: [true,'Name required'], trim: true, minlength: 2, maxlength: 100 },
  email:    { type: String, required: [true,'Email required'], unique: true, lowercase: true, trim: true,
              match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email'] },
  phone:    { type: String, trim: true },
  password: { type: String, required: [true,'Password required'], minlength: 8, select: false },
  role:     { type: String, enum: ['farmer','buyer','transporter','admin'], required: true, default: 'farmer' },
  status:   { type: String, enum: ['active','inactive','suspended','pending_verification','deactivated'], default: 'active' },
  avatar:   { type: String, default: null },

  farmerProfile:      { type: farmerProfileSchema,      default: null },
  buyerProfile:       { type: buyerProfileSchema,       default: null },
  transporterProfile: { type: transporterProfileSchema, default: null },
  adminProfile:       { type: adminProfileSchema,       default: null },

  passwordChangedAt:    { type: Date, select: false },
  passwordResetToken:   { type: String, select: false },
  passwordResetExpires: { type: Date,   select: false },
  emailVerified:   { type: Boolean, default: true },
  emailVerifiedAt: Date,
  loginAttempts: { type: Number, default: 0 },
  lockUntil:     Date,
  lastLoginAt:   Date,
  lastLoginIp:   String,

  notificationPrefs: {
    email: { type: Boolean, default: true },
    sms:   { type: Boolean, default: true },
    push:  { type: Boolean, default: true },
    orderUpdates: { type: Boolean, default: true },
    priceAlerts:  { type: Boolean, default: true },
    marketing:    { type: Boolean, default: false },
  },

  referralCode:  { type: String, unique: true, sparse: true },
  referredBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  referralCount: { type: Number, default: 0 },
  isDeleted:     { type: Boolean, default: false },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

/* ── Indexes ─────────────────────────────────────────────────── */
userSchema.index({ email: 1 });
userSchema.index({ role: 1, status: 1 });
userSchema.index({ 'farmerProfile.verified': 1 });
userSchema.index({ 'buyerProfile.verified': 1 });
userSchema.index({ 'transporterProfile.verified': 1 });

/* ── Pre-save ────────────────────────────────────────────────── */
userSchema.pre('save', async function (next) {
  if (this.role === 'farmer'      && !this.farmerProfile)      this.farmerProfile      = {};
  if (this.role === 'buyer'       && !this.buyerProfile)       this.buyerProfile       = {};
  if (this.role === 'transporter' && !this.transporterProfile) this.transporterProfile = {};
  if (this.role === 'admin'       && !this.adminProfile)       this.adminProfile       = {};
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
  next();
});

/* ── Methods ─────────────────────────────────────────────────── */
userSchema.methods.comparePassword = function (c) { return bcrypt.compare(c, this.password); };
userSchema.methods.passwordChangedAfter = function (iat) {
  return this.passwordChangedAt ? Math.floor(this.passwordChangedAt.getTime()/1000) > iat : false;
};
userSchema.methods.hasPermission = function (perm) {
  if (this.role === 'admin') return true;
  return (this.adminProfile?.permissions || []).includes(perm);
};
userSchema.methods.getActiveProfile = function () {
  return { farmer: this.farmerProfile, buyer: this.buyerProfile,
           transporter: this.transporterProfile, admin: this.adminProfile }[this.role] || null;
};
userSchema.methods.isVerified = function () {
  const p = this.getActiveProfile();
  return !p || p.verified === true || this.role === 'admin';
};

/* ── Virtuals ────────────────────────────────────────────────── */
userSchema.virtual('displayName').get(function () {
  const p = this.getActiveProfile();
  if ((this.role === 'farmer')      && p?.farmName)     return p.farmName;
  if ((this.role === 'buyer')       && p?.companyName)  return p.companyName;
  if ((this.role === 'transporter') && p?.companyName)  return p.companyName;
  return this.name;
});

module.exports = mongoose.model('User', userSchema);
