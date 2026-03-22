'use strict';
const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');

// ── Simple in-memory rate limiter ────────────────────────────────
const loginAttempts = new Map();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;

// ── protect — verify JWT and attach user ─────────────────────────
const protect = async (req, res, next) => {
  try {
    let token;
    if (req.cookies?.agrifuture_token) {
      token = req.cookies.agrifuture_token;
    } else if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authenticated. Please log in.' });
    }
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select(
      '_id role name email status avatar phone permissions passwordChangedAt farmerProfile buyerProfile transporterProfile adminLevel'
    );
    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists.' });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Account suspended. Contact support.' });
    }
    if (user.status === 'pending_verification') {
      return res.status(403).json({ success: false, message: 'Account pending verification. Check your email.' });
    }
    if (user.passwordChangedAfter && user.passwordChangedAfter(decoded.iat)) {
      return res.status(401).json({ success: false, message: 'Password changed. Please log in again.' });
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError')  return res.status(401).json({ success: false, message: 'Invalid token.' });
    if (err.name === 'TokenExpiredError')  return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    res.status(500).json({ success: false, message: 'Authentication error.' });
  }
};

// ── restrictTo — role-based access control ────────────────────────
const restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Access denied. This resource requires role: ${roles.join(' or ')}.`,
      yourRole: req.user.role,
    });
  }
  next();
};

// ── requirePermission — granular permission check ────────────────
const requirePermission = (permission) => (req, res, next) => {
  if (!req.user.hasPermission(permission)) {
    return res.status(403).json({
      success: false,
      message: `Permission denied: ${permission}`,
      yourRole: req.user.role,
    });
  }
  next();
};

// ── requireVerified — profile must be verified by admin ──────────
const requireVerified = (req, res, next) => {
  const profile =
    req.user.role === 'farmer'      ? req.user.farmerProfile :
    req.user.role === 'buyer'       ? req.user.buyerProfile  :
    req.user.role === 'transporter' ? req.user.transporterProfile : null;

  if (profile && !profile.verified && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Your account is pending admin verification. You will be notified once approved.',
    });
  }
  next();
};

// ── ownsResource — user owns the resource or is admin/manager ────
const ownsResource = (getOwnerId) => async (req, res, next) => {
  try {
    const ownerId = await getOwnerId(req);
    if (
      req.user.role === 'admin' ||
      (ownerId && ownerId.toString() === req.user._id.toString())
    ) return next();
    return res.status(403).json({ success: false, message: 'You do not have access to this resource.' });
  } catch (err) {
    next(err);
  }
};

// ── rateLimit — in-memory rate limiter for auth routes ───────────
const rateLimit = (req, res, next) => {
  const key = req.ip;
  const now = Date.now();
  const record = loginAttempts.get(key);
  if (record) {
    if (now - record.firstAttempt > RATE_LIMIT_WINDOW) {
      loginAttempts.delete(key);
    } else if (record.count >= MAX_ATTEMPTS) {
      const waitMins = Math.ceil((RATE_LIMIT_WINDOW - (now - record.firstAttempt)) / 60000);
      return res.status(429).json({ success: false, message: `Too many attempts. Try again in ${waitMins} minute(s).` });
    } else {
      record.count++;
    }
  } else {
    loginAttempts.set(key, { count: 1, firstAttempt: now });
  }
  next();
};

// ── Role-shortcut middleware helpers ──────────────────────────────
const isFarmer      = restrictTo('farmer');
const isBuyer       = restrictTo('buyer');
const isTransporter = restrictTo('transporter');
const isAdmin       = restrictTo('admin');
const isFarmerOrAdmin       = restrictTo('farmer', 'admin');
const isBuyerOrAdmin        = restrictTo('buyer', 'admin');
const isTransporterOrAdmin  = restrictTo('transporter', 'admin');
const isAnyAuthenticated    = protect; // alias for clarity

module.exports = {
  protect,
  restrictTo,
  requirePermission,
  requireVerified,
  ownsResource,
  rateLimit,
  isFarmer,
  isBuyer,
  isTransporter,
  isAdmin,
  isFarmerOrAdmin,
  isBuyerOrAdmin,
  isTransporterOrAdmin,
  isAnyAuthenticated,
};
