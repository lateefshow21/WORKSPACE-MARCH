'use strict';
/**
 * Auth Controller — v18 Platinum Edition
 * register · login · logout · refresh · me · updateProfile
 * changePassword · forgotPassword · resetPassword · onboarding · checkAuth
 */
const crypto = require('crypto');
const User   = require('../models/User');
const { signToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');

const safe = (fn) => async (req, res, next) => {
  try { await fn(req, res, next); } catch (e) { next(e); }
};

const COOKIE = (ms) => ({
  httpOnly: true,
  secure:   process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  maxAge:   ms,
});

const sendTokens = (res, user, code = 200) => {
  const access  = signToken(user._id, user.role);
  const refresh = signRefreshToken(user._id);
  res.cookie('agrifuture_token',         access,  COOKIE(24*60*60*1000));
  res.cookie('agrifuture_refresh_token', refresh, COOKIE(30*24*60*60*1000));
  const u = user.toObject ? user.toObject({ virtuals: true }) : { ...user._doc };
  delete u.password; delete u.passwordResetToken; delete u.passwordResetExpires;
  delete u.emailVerificationToken; delete u.mfaSecret; delete u.activeSessions;
  return res.status(code).json({ success: true, accessToken: access, data: { user: u } });
};

exports.register = safe(async (req, res) => {
  const { name, email, password, role, phone } = req.body;
  if (!name || !email || !password || !role)
    return res.status(400).json({ success: false, message: 'name, email, password and role are required.' });
  if (!['farmer','buyer','transporter'].includes(role))
    return res.status(400).json({ success: false, message: 'Role must be farmer, buyer, or transporter.' });
  if (password.length < 8)
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ success: false, message: 'Email already registered. Please login.' });

  const user = await User.create({
    name: name.trim(), email: email.toLowerCase().trim(),
    password, role, phone: phone?.trim(),
    status: 'active', emailVerified: true,
    referralCode: crypto.randomBytes(4).toString('hex').toUpperCase(),
  });
  return sendTokens(res, user, 201);
});

exports.login = safe(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ success: false, message: 'Email and password are required.' });

  const user = await User.findOne({ email: email.toLowerCase(), isDeleted: { $ne: true } }).select('+password');
  if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password.' });

  if (user.lockUntil && user.lockUntil > new Date()) {
    const m = Math.ceil((user.lockUntil - new Date()) / 60000);
    return res.status(423).json({ success: false, message: `Account locked. Retry in ${m} min.` });
  }
  const ok = await user.comparePassword(password);
  if (!ok) {
    const att = (user.loginAttempts || 0) + 1;
    const upd = { loginAttempts: att };
    if (att >= 5) upd.lockUntil = new Date(Date.now() + 15*60*1000);
    await User.findByIdAndUpdate(user._id, upd);
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }
  if (user.status === 'suspended')
    return res.status(403).json({ success: false, message: 'Account suspended. Contact support.' });

  await User.findByIdAndUpdate(user._id, { loginAttempts: 0, $unset: { lockUntil: 1 }, lastLoginAt: new Date(), lastLoginIp: req.ip });
  return sendTokens(res, user);
});

exports.logout = (_req, res) => {
  res.clearCookie('agrifuture_token');
  res.clearCookie('agrifuture_refresh_token');
  res.json({ success: true, message: 'Logged out successfully.' });
};

exports.refreshToken = safe(async (req, res) => {
  const token = req.cookies?.agrifuture_refresh_token || req.body?.refreshToken;
  if (!token) return res.status(401).json({ success: false, message: 'No refresh token.' });
  const decoded = verifyRefreshToken(token);
  const user    = await User.findById(decoded.id);
  if (!user || user.status === 'suspended')
    return res.status(401).json({ success: false, message: 'Invalid session.' });
  const access = signToken(user._id, user.role);
  res.cookie('agrifuture_token', access, COOKIE(24*60*60*1000));
  res.json({ success: true, accessToken: access });
});

exports.getMe = safe(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  res.json({ success: true, data: { user } });
});

exports.checkAuth = (req, res) => res.json({
  success: true,
  data: { user: { _id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role, status: req.user.status, avatar: req.user.avatar } },
});

exports.updateProfile = safe(async (req, res) => {
  const SAFE = ['name','phone','avatar','notificationPrefs'];
  const updates = {};
  SAFE.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const roleField = { farmer:'farmerProfile', buyer:'buyerProfile', transporter:'transporterProfile' }[req.user.role];
  if (roleField && req.body[roleField]) {
    const existing = (req.user[roleField] || {}).toObject ? (req.user[roleField]).toObject() : { ...(req.user[roleField] || {}) };
    updates[roleField] = { ...existing, ...req.body[roleField] };
  }
  const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true });
  res.json({ success: true, data: { user } });
});

exports.changePassword = safe(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword)
    return res.status(400).json({ success: false, message: 'Both passwords are required.' });
  if (newPassword.length < 8)
    return res.status(400).json({ success: false, message: 'New password must be ≥8 chars.' });
  const user = await User.findById(req.user._id).select('+password');
  if (!await user.comparePassword(currentPassword))
    return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password changed successfully.' });
});

exports.forgotPassword = safe(async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, message: 'Email is required.' });
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return res.json({ success: true, message: 'If that email exists, a reset link was sent.' });

  const token = crypto.randomBytes(32).toString('hex');
  await User.findByIdAndUpdate(user._id, {
    passwordResetToken:   crypto.createHash('sha256').update(token).digest('hex'),
    passwordResetExpires: new Date(Date.now() + 60*60*1000),
  });
  const url = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
  if (process.env.NODE_ENV !== 'production') console.log('[DEV] Reset URL:', url);
  res.json({ success: true, message: 'If that email exists, a reset link was sent.',
    ...(process.env.NODE_ENV !== 'production' && { resetUrl: url }) });
});

exports.resetPassword = safe(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password)
    return res.status(400).json({ success: false, message: 'Token and password required.' });
  const hashed = crypto.createHash('sha256').update(token).digest('hex');
  const user   = await User.findOne({ passwordResetToken: hashed, passwordResetExpires: { $gt: new Date() } }).select('+password');
  if (!user) return res.status(400).json({ success: false, message: 'Token invalid or expired.' });
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  return sendTokens(res, user);
});

exports.onboarding = safe(async (req, res) => {
  const field = { farmer:'farmerProfile', buyer:'buyerProfile', transporter:'transporterProfile' }[req.user.role];
  if (!field) return res.status(400).json({ success: false, message: 'Admins skip onboarding.' });
  const existing = (req.user[field] || {}).toObject ? req.user[field].toObject() : { ...(req.user[field] || {}) };
  const user = await User.findByIdAndUpdate(req.user._id, { $set: { [field]: { ...existing, ...req.body } } }, { new: true, runValidators: true });
  res.json({ success: true, message: 'Profile saved.', data: { user } });
});
