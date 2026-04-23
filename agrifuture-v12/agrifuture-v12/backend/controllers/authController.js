const crypto = require('crypto');
const User = require('../models/User');
const Activity = require('../models/Activity');
const {
  signToken, signRefreshToken,
  setCookieToken, setRefreshCookie,
  verifyRefreshToken, generatePasswordResetToken
} = require('../utils/jwt');

// Helper: send token response
const sendTokenResponse = async (user, statusCode, res) => {
  const token = signToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  setCookieToken(res, token);
  setRefreshCookie(res, refreshToken);

  // Update last login
  await User.findByIdAndUpdate(user._id, {
    lastLogin: new Date(),
    $inc: { loginCount: 1 },
  });

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      isPro: user.isPro,
      avatar: user.avatar,
      phone: user.phone,
      department: user.department,
      location: user.location,
      bio: user.bio,
      notifications: user.notifications,
      lastLogin: user.lastLogin,
      loginCount: user.loginCount,
    },
  });
};

// ── Register ──────────────────────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { name, email, password, role, department, phone } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'Name, email and password are required.' });

    if (await User.findOne({ email }))
      return res.status(409).json({ success: false, message: 'Email already registered.' });

    const user = await User.create({ name, email, password, role: role || 'surveyor', department, phone });

    // Log activity
    await Activity.create({
      userId: user._id,
      type: 'user_added',
      title: 'Welcome to Agrifuture!',
      message: `Your account was created successfully as ${user.role}.`,
      severity: 'success',
    });

    await sendTokenResponse(user, 201, res);
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Registration failed. Try again.' });
  }
};

// ── Login ─────────────────────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password required.' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });

    if (user.status === 'suspended')
      return res.status(403).json({ success: false, message: 'Account suspended. Contact admin.' });

    await sendTokenResponse(user, 200, res);
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Login failed.' });
  }
};

// ── Refresh Token ─────────────────────────────────────────────────────────────
const refreshToken = async (req, res) => {
  try {
    const token = req.cookies?.agrifuture_refresh;
    if (!token) return res.status(401).json({ success: false, message: 'No refresh token.' });

    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ success: false, message: 'User not found.' });

    const newToken = signToken(user._id);
    setCookieToken(res, newToken);
    res.json({ success: true, token: newToken });
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
  }
};

// ── Logout ────────────────────────────────────────────────────────────────────
const logout = (req, res) => {
  res.clearCookie('agrifuture_token');
  res.clearCookie('agrifuture_refresh');
  res.json({ success: true, message: 'Logged out.' });
};

// ── Get Me ────────────────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ── Update Profile ────────────────────────────────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const allowed = ['name', 'phone', 'department', 'location', 'bio', 'avatar', 'notifications'];
    const updates = {};
    allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
    res.json({ success: true, message: 'Profile updated.', user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ── Change Password ───────────────────────────────────────────────────────────
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res.status(400).json({ success: false, message: 'Both passwords required.' });

    const user = await User.findById(req.user.id).select('+password');
    if (!(await user.comparePassword(currentPassword)))
      return res.status(401).json({ success: false, message: 'Current password incorrect.' });

    user.password = newPassword;
    await user.save();

    await Activity.create({
      userId: user._id, type: 'system',
      title: 'Password Changed', message: 'Your password was updated successfully.', severity: 'info',
    });

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ── Forgot Password ───────────────────────────────────────────────────────────
const forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user)
      return res.status(404).json({ success: false, message: 'No account with that email.' });

    const { token, hash, expires } = generatePasswordResetToken();
    user.resetPasswordToken = hash;
    user.resetPasswordExpires = expires;
    await user.save({ validateBeforeSave: false });

    // In production: send email. For now, return token in dev mode.
    const resetURL = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${token}`;
    console.log('Password reset URL (dev):', resetURL);

    res.json({
      success: true,
      message: 'Password reset link sent to email.',
      ...(process.env.NODE_ENV === 'development' && { resetURL }),
    });
  } catch {
    res.status(500).json({ success: false, message: 'Error sending reset email.' });
  }
};

// ── Reset Password ────────────────────────────────────────────────────────────
const resetPassword = async (req, res) => {
  try {
    const hash = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hash,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user)
      return res.status(400).json({ success: false, message: 'Token invalid or expired.' });

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    await sendTokenResponse(user, 200, res);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ── Get All Users (admin/manager) ─────────────────────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, status, search } = req.query;
    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      data: users,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
};

// ── Update User Status (admin) ────────────────────────────────────────────────
const updateUserStatus = async (req, res) => {
  try {
    const { status, role } = req.body;
    const updates = {};
    if (status) updates.status = status;
    if (role) updates.role = role;

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ── Delete User (admin) ───────────────────────────────────────────────────────
const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id.toString())
      return res.status(400).json({ success: false, message: 'Cannot delete your own account.' });
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted.' });
  } catch {
    res.status(500).json({ success: false, message: 'Delete failed.' });
  }
};

module.exports = {
  register, login, refreshToken, logout, getMe,
  updateProfile, changePassword, forgotPassword, resetPassword,
  getAllUsers, updateUserStatus, deleteUser,
};
