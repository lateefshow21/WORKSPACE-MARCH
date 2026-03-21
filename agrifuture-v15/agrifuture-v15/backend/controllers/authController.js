'use strict';
const crypto        = require('crypto');
const User          = require('../models/User');
const { signToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');

// ── helpers ───────────────────────────────────────────────────────
const cookieOpts = (maxAgeMs) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  maxAge: maxAgeMs,
});

const sendAuthResponse = (res, user, statusCode = 200) => {
  const accessToken  = signToken(user._id, user.role);
  const refreshToken = signRefreshToken(user._id);

  res.cookie('agrifuture_token',         accessToken,  cookieOpts(24 * 60 * 60 * 1000));         // 24h
  res.cookie('agrifuture_refresh_token', refreshToken, cookieOpts(30 * 24 * 60 * 60 * 1000));    // 30d

  // Strip sensitive fields
  const userObj = user.toObject({ virtuals: true });
  delete userObj.password;
  delete userObj.activeSessions;
  delete userObj.passwordResetToken;
  delete userObj.passwordResetExpires;
  delete userObj.emailVerificationToken;

  return res.status(statusCode).json({
    success: true,
    accessToken,
    data: { user: userObj },
  });
};

// Build role-specific dashboard redirect
const getDashboardPath = (role) => {
  const paths = {
    farmer:      '/dashboard',
    buyer:       '/buyer/dashboard',
    transporter: '/transporter/dashboard',
    admin:       '/admin/dashboard',
  };
  return paths[role] || '/dashboard';
};

// ── REGISTER ──────────────────────────────────────────────────────
exports.register = async (req, res) => {
  const { name, email, password, role, phone } = req.body;

  // Validate role
  const allowedRoles = ['farmer', 'buyer', 'transporter'];
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ success: false, message: 'Role must be farmer, buyer, or transporter.' });
  }

  // Check duplicate
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ success: false, message: 'Email already registered. Please login.' });
  }

  const user = await User.create({ name, email, password, role, phone, status: 'active' });

  // Generate email verification token (mock — in prod, send email)
  const verToken = user.createEmailVerificationToken();
  await user.save({ validateBeforeSave: false });

  sendAuthResponse(res, user, 201);
};

// ── LOGIN ─────────────────────────────────────────────────────────
exports.login = async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +activeSessions');
  if (!user || !(await user.correctPassword(password))) {
    return res.status(401).json({ success: false, message: 'Incorrect email or password.' });
  }

  // If role specified, enforce it (optional strict login)
  if (role && user.role !== role) {
    return res.status(403).json({
      success: false,
      message: `This account is registered as a ${user.role}. Please use the ${user.role} login.`,
    });
  }

  if (user.status === 'suspended') {
    return res.status(403).json({ success: false, message: 'Account suspended. Contact support@agrifuture.ng' });
  }

  // Update login metadata
  user.lastLogin    = new Date();
  user.loginCount   = (user.loginCount || 0) + 1;
  user.lastActivity = new Date();
  await user.save({ validateBeforeSave: false });

  sendAuthResponse(res, user);
};

// ── REFRESH TOKEN ─────────────────────────────────────────────────
exports.refreshToken = async (req, res) => {
  const token = req.cookies?.agrifuture_refresh_token || req.body?.refreshToken;
  if (!token) return res.status(401).json({ success: false, message: 'No refresh token.' });

  try {
    const decoded = verifyRefreshToken(token);
    const user    = await User.findById(decoded.id);
    if (!user || user.status === 'suspended') {
      return res.status(401).json({ success: false, message: 'Invalid session.' });
    }
    const accessToken = signToken(user._id, user.role);
    res.cookie('agrifuture_token', accessToken, cookieOpts(24 * 60 * 60 * 1000));
    res.json({ success: true, accessToken });
  } catch {
    res.status(401).json({ success: false, message: 'Refresh token expired. Please login again.' });
  }
};

// ── LOGOUT ────────────────────────────────────────────────────────
exports.logout = (req, res) => {
  res.cookie('agrifuture_token',         '', { maxAge: 0 });
  res.cookie('agrifuture_refresh_token', '', { maxAge: 0 });
  res.json({ success: true, message: 'Logged out successfully.' });
};

// ── GET ME ────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, data: { user, dashboardPath: getDashboardPath(user.role) } });
};

// ── UPDATE PROFILE ────────────────────────────────────────────────
exports.updateProfile = async (req, res) => {
  const forbidden = ['password','role','email','status','adminLevel'];
  const updates   = Object.fromEntries(
    Object.entries(req.body).filter(([k]) => !forbidden.includes(k))
  );

  // Route role-specific profile updates
  if (updates.farmerProfile      && req.user.role === 'farmer')      updates.farmerProfile      = { ...req.user.farmerProfile?._doc, ...updates.farmerProfile };
  if (updates.buyerProfile       && req.user.role === 'buyer')       updates.buyerProfile       = { ...req.user.buyerProfile?._doc,  ...updates.buyerProfile };
  if (updates.transporterProfile && req.user.role === 'transporter') updates.transporterProfile = { ...req.user.transporterProfile?._doc, ...updates.transporterProfile };

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, data: { user } });
};

// ── COMPLETE ONBOARDING PROFILE ───────────────────────────────────
exports.completeOnboarding = async (req, res) => {
  const user = await User.findById(req.user._id);
  const profileKey = {
    farmer:      'farmerProfile',
    buyer:       'buyerProfile',
    transporter: 'transporterProfile',
  }[user.role];

  if (!profileKey) return res.status(400).json({ success: false, message: 'Admins do not have an onboarding profile.' });

  user[profileKey] = { ...(user[profileKey]?._doc || {}), ...req.body };
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, message: 'Profile updated successfully.', data: { user } });
};

// ── CHANGE PASSWORD ───────────────────────────────────────────────
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.correctPassword(currentPassword))) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
  }
  user.password = newPassword;
  await user.save();
  sendAuthResponse(res, user);
};

// ── FORGOT PASSWORD ───────────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase() });
  if (!user) return res.status(200).json({ success: true, message: 'If that email exists, a reset link has been sent.' });
  const token = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });
  // In production: send email with reset link
  // For dev: return token directly
  res.json({
    success: true,
    message: 'Password reset link sent.',
    ...(process.env.NODE_ENV === 'development' && { debug_token: token }),
  });
};

// ── RESET PASSWORD ────────────────────────────────────────────────
exports.resetPassword = async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({ passwordResetToken: hashedToken, passwordResetExpires: { $gt: Date.now() } });
  if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
  user.password             = req.body.password;
  user.passwordResetToken   = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  sendAuthResponse(res, user);
};

// ── ADMIN: GET ALL USERS ──────────────────────────────────────────
exports.getAllUsers = async (req, res) => {
  const { role, status, search, page = 1, limit = 20 } = req.query;
  const filter = { deletedAt: null };
  if (role)   filter.role   = role;
  if (status) filter.status = status;
  if (search) filter.$or = [
    { name:  { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
    { phone: { $regex: search, $options: 'i' } },
  ];
  const skip  = (page - 1) * limit;
  const total = await User.countDocuments(filter);
  const users = await User.find(filter).skip(skip).limit(Number(limit)).sort({ createdAt: -1 });
  res.json({ success: true, total, page: Number(page), pages: Math.ceil(total/limit), data: { users } });
};

// ── ADMIN: GET USER BY ID ────────────────────────────────────────
exports.getUserById = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  res.json({ success: true, data: { user } });
};

// ── ADMIN: UPDATE USER STATUS ────────────────────────────────────
exports.updateUserStatus = async (req, res) => {
  const { status } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  res.json({ success: true, data: { user } });
};

// ── ADMIN: VERIFY PROFILE ─────────────────────────────────────────
exports.verifyUserProfile = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

  const profileKey = { farmer:'farmerProfile', buyer:'buyerProfile', transporter:'transporterProfile' }[user.role];
  if (!profileKey) return res.status(400).json({ success: false, message: 'Admins have no profile to verify.' });

  user[profileKey] = { ...user[profileKey]?._doc, verified: true, verifiedAt: new Date() };
  user.status = 'active';
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, message: `${user.role} profile verified successfully.`, data: { user } });
};

// ── ADMIN: ASSIGN PERMISSIONS OVERRIDE ───────────────────────────
exports.updatePermissions = async (req, res) => {
  const { permissions } = req.body; // { 'orders:approve': true, 'financials:write': false }
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  Object.entries(permissions).forEach(([k,v]) => user.permissions.set(k, v));
  await user.save({ validateBeforeSave: false });
  res.json({ success: true, message: 'Permissions updated.', data: { user } });
};

// ── ADMIN: DELETE USER ────────────────────────────────────────────
exports.deleteUser = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { deletedAt: new Date(), deletedBy: req.user._id },
    { new: true }
  );
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  res.json({ success: true, message: 'User soft-deleted.' });
};

// ── GET ROLE STATS (admin dashboard) ─────────────────────────────
exports.getRoleStats = async (req, res) => {
  const stats = await User.aggregate([
    { $match: { deletedAt: null } },
    { $group: { _id: { role: '$role', status: '$status' }, count: { $sum: 1 } } },
  ]);
  const summary = { farmer:{}, buyer:{}, transporter:{}, admin:{} };
  stats.forEach(s => {
    if (!summary[s._id.role]) summary[s._id.role] = {};
    summary[s._id.role][s._id.status] = s.count;
  });
  const totals = await User.aggregate([
    { $match: { deletedAt: null } },
    { $group: { _id: '$role', total: { $sum: 1 } } },
  ]);
  res.json({ success: true, data: { byRoleStatus: summary, totals } });
};
