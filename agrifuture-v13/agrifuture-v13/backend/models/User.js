'use strict';
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const crypto   = require('crypto');

// ─── Embedded sub-schemas ────────────────────────────────────────
const notificationPrefsSchema = new mongoose.Schema({
  email:         { type: Boolean, default: true },
  push:          { type: Boolean, default: true },
  sms:           { type: Boolean, default: false },
  whatsapp:      { type: Boolean, default: true },
  harvest:       { type: Boolean, default: true },
  pest:          { type: Boolean, default: true },
  weather:       { type: Boolean, default: false },
  tasks:         { type: Boolean, default: true },
  financial:     { type: Boolean, default: true },
  orders:        { type: Boolean, default: true },
  shipments:     { type: Boolean, default: true },
  weeklyReport:  { type: Boolean, default: true },
}, { _id: false });

const preferencesSchema = new mongoose.Schema({
  theme:             { type: String, enum: ['light','dark','auto'], default: 'auto' },
  accentColor:       { type: String, enum: ['green','orange','blue','purple','teal'], default: 'green' },
  density:           { type: String, enum: ['comfortable','compact','spacious'], default: 'comfortable' },
  currency:          { type: String, default: 'NGN' },
  dateFormat:        { type: String, default: 'DD/MM/YYYY' },
  unitSystem:        { type: String, enum: ['metric','imperial'], default: 'metric' },
  language:          { type: String, default: 'en' },
  timezone:          { type: String, default: 'Africa/Lagos' },
  sidebarCollapsed:  { type: Boolean, default: false },
  notifications:     { type: notificationPrefsSchema, default: () => ({}) },
}, { _id: false });

const sessionSchema = new mongoose.Schema({
  token:      String,
  device:     String,
  ip:         String,
  userAgent:  String,
  lastUsed:   { type: Date, default: Date.now },
  createdAt:  { type: Date, default: Date.now },
});

// ─── Role-specific profile schemas ──────────────────────────────
const farmerProfileSchema = new mongoose.Schema({
  farmName:          { type: String, trim: true },
  farmSize:          { type: Number },           // hectares
  farmSizeUnit:      { type: String, default: 'ha' },
  farmLocation:      { type: String, trim: true },
  farmCoordinates:   { lat: Number, lng: Number },
  farmType:          { type: [String], default: [] }, // arable, livestock, mixed, horticulture
  primaryCrops:      { type: [String], default: [] },
  certifications:    { type: [String], default: [] }, // GlobalGAP, Organic, NAFDAC
  farmingMethod:     { type: String, enum: ['conventional','organic','integrated','precision'], default: 'conventional' },
  yearsExperience:   { type: Number, default: 0 },
  registrationNo:    { type: String, trim: true }, // CAC/NAFDAC reg
  bankDetails: {
    bankName:        String,
    accountNumber:   String,
    accountName:     String,
    bvn:             String,
  },
  verified:          { type: Boolean, default: false },
  verifiedAt:        Date,
  rating:            { type: Number, default: 0, min: 0, max: 5 },
  totalSales:        { type: Number, default: 0 },
  totalReviews:      { type: Number, default: 0 },
}, { _id: false });

const buyerProfileSchema = new mongoose.Schema({
  companyName:       { type: String, trim: true },
  companyType:       { type: String, enum: ['retailer','wholesaler','processor','exporter','restaurant','individual','ngo'], default: 'wholesaler' },
  businessAddress:   { type: String, trim: true },
  cacNumber:         { type: String, trim: true },
  taxId:             { type: String, trim: true },
  preferredProducts: { type: [String], default: [] },
  preferredCertifications: { type: [String], default: [] },
  volumeRequirement: { type: String, enum: ['small','medium','large','bulk'], default: 'medium' },
  paymentPreference: { type: String, enum: ['advance','on_delivery','net14','net30','lc'], default: 'on_delivery' },
  deliveryZones:     { type: [String], default: [] },
  verified:          { type: Boolean, default: false },
  verifiedAt:        Date,
  creditLimit:       { type: Number, default: 0 },
  creditScore:       { type: Number, default: 0, min: 0, max: 100 },
  rating:            { type: Number, default: 0, min: 0, max: 5 },
  totalOrders:       { type: Number, default: 0 },
  totalSpent:        { type: Number, default: 0 },
  bankDetails: {
    bankName:        String,
    accountNumber:   String,
    accountName:     String,
  },
}, { _id: false });

const transporterProfileSchema = new mongoose.Schema({
  companyName:       { type: String, trim: true },
  operationType:     { type: String, enum: ['owner_driver','fleet_owner','logistics_company'], default: 'owner_driver' },
  vehicleTypes:      { type: [String], default: [] }, // refrigerated, flatbed, pickup, truck, van
  totalVehicles:     { type: Number, default: 1 },
  operatingStates:   { type: [String], default: [] },
  hasRefrigeration:  { type: Boolean, default: false },
  maxLoadCapacity:   { type: Number, default: 0 }, // kg
  baseLocation:      { type: String, trim: true },
  licenseNumber:     { type: String, trim: true },
  insuranceNumber:   { type: String, trim: true },
  insuranceExpiry:   Date,
  pricePerKm:        { type: Number, default: 0 },
  minDistance:       { type: Number, default: 0 },
  verified:          { type: Boolean, default: false },
  verifiedAt:        Date,
  rating:            { type: Number, default: 0, min: 0, max: 5 },
  totalDeliveries:   { type: Number, default: 0 },
  onTimeRate:        { type: Number, default: 0 },
  bankDetails: {
    bankName:        String,
    accountNumber:   String,
    accountName:     String,
  },
}, { _id: false });

// ─── Main User Schema ────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  // Core identity
  name:             { type: String, required: [true,'Name is required'], trim: true, maxlength: 100 },
  email:            { type: String, required: [true,'Email is required'], unique: true, lowercase: true, trim: true,
                      match: [/^\S+@\S+\.\S+$/, 'Invalid email address'] },
  phone:            { type: String, trim: true },
  avatar:           { type: String, default: null },

  // Role — the 4 core roles of v13
  role:             { type: String, enum: ['farmer','buyer','transporter','admin'], required: true, default: 'farmer' },
  status:           { type: String, enum: ['active','inactive','suspended','pending_verification'], default: 'pending_verification' },

  // Auth
  password:         { type: String, required: [true,'Password is required'], minlength: 8, select: false },
  passwordChangedAt: Date,
  passwordResetToken: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },
  emailVerificationToken: { type: String, select: false },
  emailVerified:    { type: Boolean, default: false },
  emailVerifiedAt:  Date,
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret:  { type: String, select: false },

  // Permissions — granular overrides on top of role defaults
  permissions:      {
    type: Map,
    of: Boolean,
    default: {},
  },

  // Role-specific profiles
  farmerProfile:     { type: farmerProfileSchema, default: null },
  buyerProfile:      { type: buyerProfileSchema,  default: null },
  transporterProfile:{ type: transporterProfileSchema, default: null },

  // Admin-specific
  adminLevel:       { type: String, enum: ['super','operations','support','readonly'], default: null },
  managedRegions:   { type: [String], default: [] },

  // System
  preferences:      { type: preferencesSchema, default: () => ({}) },
  activeSessions:   { type: [sessionSchema], default: [], select: false },
  lastLogin:        Date,
  lastActivity:     Date,
  loginCount:       { type: Number, default: 0 },
  ipHistory:        { type: [String], select: false },

  // Soft-delete
  deletedAt:        { type: Date, default: null },
  deletedBy:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ─── Indexes ─────────────────────────────────────────────────────
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1, status: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ 'farmerProfile.verified': 1 });
userSchema.index({ 'buyerProfile.verified': 1 });
userSchema.index({ 'transporterProfile.verified': 1 });

// ─── Virtuals ─────────────────────────────────────────────────────
userSchema.virtual('initials').get(function () {
  return this.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
});

userSchema.virtual('profileComplete').get(function () {
  if (this.role === 'farmer')      return !!(this.farmerProfile?.farmName && this.farmerProfile?.farmLocation);
  if (this.role === 'buyer')       return !!(this.buyerProfile?.companyName && this.buyerProfile?.businessAddress);
  if (this.role === 'transporter') return !!(this.transporterProfile?.companyName && this.transporterProfile?.licenseNumber);
  return true;
});

userSchema.virtual('displayRole').get(function () {
  const map = { farmer:'Farmer', buyer:'Buyer', transporter:'Transporter', admin:'Administrator' };
  return map[this.role] || this.role;
});

// ─── Pre-save hooks ───────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
  next();
});

// Auto-set profile based on role when creating
userSchema.pre('save', function (next) {
  if (this.isNew) {
    if (this.role === 'farmer'      && !this.farmerProfile)      this.farmerProfile      = {};
    if (this.role === 'buyer'       && !this.buyerProfile)       this.buyerProfile       = {};
    if (this.role === 'transporter' && !this.transporterProfile) this.transporterProfile = {};
  }
  next();
});

// ─── Instance methods ─────────────────────────────────────────────
userSchema.methods.correctPassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.passwordChangedAfter = function (jwtIat) {
  if (this.passwordChangedAt) {
    return Math.round(this.passwordChangedAt.getTime() / 1000) > jwtIat;
  }
  return false;
};

userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);
  return resetToken;
};

userSchema.methods.createEmailVerificationToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.emailVerificationToken = crypto.createHash('sha256').update(token).digest('hex');
  return token;
};

userSchema.methods.hasPermission = function (permission) {
  // Check granular permission map first
  if (this.permissions?.has(permission)) return this.permissions.get(permission);
  // Fall back to role defaults
  return rolePermissions[this.role]?.includes(permission) ?? false;
};

// ─── Role default permissions ─────────────────────────────────────
const rolePermissions = {
  admin: [
    'users:read','users:write','users:delete','users:verify',
    'farms:read','farms:write','farms:delete',
    'orders:read','orders:write','orders:delete','orders:approve',
    'shipments:read','shipments:write','shipments:delete',
    'products:read','products:write','products:delete','products:approve',
    'financials:read','financials:write',
    'reports:read','reports:write',
    'analytics:read',
    'marketplace:read','marketplace:write','marketplace:moderate',
    'compliance:read','compliance:write',
    'system:config','system:audit','system:broadcast',
    'contracts:read','contracts:write','contracts:approve',
    'payments:read','payments:write','payments:process',
    'disputes:read','disputes:write','disputes:resolve',
    'notifications:send',
  ],
  farmer: [
    'products:read','products:write',
    'orders:read','orders:create',
    'shipments:read',
    'marketplace:read','marketplace:sell',
    'analytics:own',
    'reports:own',
    'contracts:read','contracts:create',
    'financials:own',
    'farm:manage',
    'inventory:manage',
    'compliance:own',
    'disputes:create','disputes:own',
  ],
  buyer: [
    'products:read',
    'orders:read','orders:create','orders:own',
    'shipments:read','shipments:own',
    'marketplace:read','marketplace:buy',
    'contracts:read','contracts:create',
    'financials:own',
    'analytics:own',
    'disputes:create','disputes:own',
    'payments:own',
  ],
  transporter: [
    'shipments:read','shipments:create','shipments:own','shipments:update',
    'orders:read_assigned',
    'marketplace:transport',
    'analytics:own',
    'financials:own',
    'disputes:create','disputes:own',
    'vehicles:manage',
  ],
};

userSchema.statics.rolePermissions = rolePermissions;

module.exports = mongoose.model('User', userSchema);
