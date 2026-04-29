const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const notificationPrefsSchema = new mongoose.Schema({
  email: { type: Boolean, default: true },
  push: { type: Boolean, default: true },
  harvest: { type: Boolean, default: true },
  pest: { type: Boolean, default: true },
  weather: { type: Boolean, default: false },
  tasks: { type: Boolean, default: true },
  financial: { type: Boolean, default: true },
  weeklyReport: { type: Boolean, default: true },
}, { _id: false });

const preferencesSchema = new mongoose.Schema({
  theme: { type: String, enum: ['light', 'dark', 'auto'], default: 'auto' },
  accentColor: { type: String, enum: ['green', 'orange', 'blue', 'purple', 'teal'], default: 'green' },
  density: { type: String, enum: ['comfortable', 'compact', 'spacious'], default: 'comfortable' },
  currency: { type: String, default: 'USD' },
  dateFormat: { type: String, default: 'DD/MM/YYYY' },
  unitSystem: { type: String, enum: ['metric', 'imperial'], default: 'metric' },
  language: { type: String, default: 'en' },
  timezone: { type: String, default: 'UTC' },
  sidebarCollapsed: { type: Boolean, default: false },
  dashboardLayout: { type: [String], default: ['kpis', 'fields', 'weather', 'tasks', 'financial', 'activity'] },
  notifications: { type: notificationPrefsSchema, default: () => ({}) },
}, { _id: false });

const sessionSchema = new mongoose.Schema({
  token: String,
  device: String,
  ip: String,
  userAgent: String,
  lastUsed: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['admin', 'manager', 'surveyor', 'viewer'], default: 'surveyor' },
  status: { type: String, enum: ['active', 'inactive', 'suspended', 'pending'], default: 'active' },
  avatar: { type: String, default: null },
  phone: { type: String, trim: true },
  department: { type: String, trim: true },
  location: { type: String, trim: true },
  bio: { type: String, maxlength: 500 },
  employeeId: { type: String, unique: true, sparse: true },
  preferences: { type: preferencesSchema, default: () => ({}) },
  refreshTokens: [sessionSchema],
  passwordResetToken: String,
  passwordResetExpires: Date,
  emailVerificationToken: String,
  emailVerified: { type: Boolean, default: false },
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret: { type: String, select: false },
  invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  onboardingComplete: { type: Boolean, default: false },
  proTier: { type: Boolean, default: false },
  loginCount: { type: Number, default: 0 },
  lastLogin: Date,
  lastActive: Date,
  failedLoginAttempts: { type: Number, default: 0 },
  lockUntil: Date,
  assignedFields: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Field' }],
}, { timestamps: true });

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ role: 1, status: 1 });
userSchema.index({ createdAt: -1 });

// Virtuals
userSchema.virtual('initials').get(function () {
  return this.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
});

userSchema.virtual('isLocked').get(function () {
  return this.lockUntil && this.lockUntil > Date.now();
});

userSchema.virtual('isProActive').get(function () {
  return this.proTier === true;
});

userSchema.virtual('fullAvatarUrl').get(function () {
  if (!this.avatar) return null;
  return this.avatar.startsWith('http') ? this.avatar : `/uploads/avatars/${this.avatar}`;
});

// Hooks
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Methods
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;
  return resetToken;
};

userSchema.methods.createEmailVerificationToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.emailVerificationToken = crypto.createHash('sha256').update(token).digest('hex');
  return token;
};

userSchema.methods.incrementLoginAttempts = async function () {
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({ $set: { failedLoginAttempts: 1 }, $unset: { lockUntil: 1 } });
  }
  const updates = { $inc: { failedLoginAttempts: 1 } };
  if (this.failedLoginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + 30 * 60 * 1000 };
  }
  return this.updateOne(updates);
};

// Static methods
userSchema.statics.findByEmail = function (email) {
  return this.findOne({ email: email.toLowerCase().trim() });
};

module.exports = mongoose.model('User', userSchema);
