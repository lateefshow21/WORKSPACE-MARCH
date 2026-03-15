const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');

// Simple in-memory rate limiter for login attempts
const loginAttempts = new Map();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 min
const MAX_ATTEMPTS = 10;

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

    const user = await User.findById(decoded.id).select('_id role name email status passwordChangedAt');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists.' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Account suspended.' });
    }

    // Check if password changed after token was issued
    if (user.passwordChangedAfter && user.passwordChangedAfter(decoded.iat)) {
      return res.status(401).json({ success: false, message: 'Password changed. Please log in again.' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    }
    res.status(500).json({ success: false, message: 'Authentication error.' });
  }
};

const restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Access denied. Required role: ${roles.join(' or ')}`,
    });
  }
  next();
};

// Rate limiter middleware for sensitive routes
const rateLimit = (req, res, next) => {
  const key = req.ip;
  const now = Date.now();
  const record = loginAttempts.get(key);

  if (record) {
    if (now - record.firstAttempt > RATE_LIMIT_WINDOW) {
      loginAttempts.delete(key);
    } else if (record.count >= MAX_ATTEMPTS) {
      const waitMins = Math.ceil((RATE_LIMIT_WINDOW - (now - record.firstAttempt)) / 60000);
      return res.status(429).json({
        success: false,
        message: `Too many attempts. Try again in ${waitMins} minute(s).`,
      });
    } else {
      record.count++;
    }
  } else {
    loginAttempts.set(key, { count: 1, firstAttempt: now });
  }

  next();
};

module.exports = { protect, restrictTo, rateLimit };
