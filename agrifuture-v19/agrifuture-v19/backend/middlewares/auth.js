'use strict';
const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');

/* protect — verify JWT, attach user */
const protect = async (req, res, next) => {
  try {
    let token;
    if (req.cookies?.agrifuture_token) {
      token = req.cookies.agrifuture_token;
    } else if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return res.status(401).json({ success: false, message: 'Not authenticated. Please log in.' });

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select(
      '_id role name email status avatar phone notificationPrefs farmerProfile buyerProfile transporterProfile adminProfile passwordChangedAt createdAt'
    );
    if (!user || user.isDeleted) return res.status(401).json({ success: false, message: 'User no longer exists.' });
    if (user.status === 'suspended')           return res.status(403).json({ success: false, message: 'Account suspended. Contact support.' });
    if (user.status === 'deactivated')         return res.status(403).json({ success: false, message: 'Account deactivated.' });
    if (user.passwordChangedAfter && user.passwordChangedAfter(decoded.iat))
      return res.status(401).json({ success: false, message: 'Password changed. Please log in again.' });

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') return res.status(401).json({ success: false, message: 'Invalid token.' });
    if (err.name === 'TokenExpiredError') return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    next(err);
  }
};

/* restrictTo — role-based gate */
const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Not authenticated.' });
  if (!roles.includes(req.user.role))
    return res.status(403).json({ success: false, message: `Access denied. Required: ${roles.join(' or ')}.`, yourRole: req.user.role });
  next();
};

/* requirePermission — granular flag */
const requirePermission = (perm) => (req, res, next) => {
  if (!req.user?.hasPermission(perm))
    return res.status(403).json({ success: false, message: `Permission denied: ${perm}` });
  next();
};

/* requireVerified — profile verified by admin */
const requireVerified = (req, res, next) => {
  if (req.user.role === 'admin') return next();
  const p = req.user.getActiveProfile ? req.user.getActiveProfile() : null;
  if (p && !p.verified)
    return res.status(403).json({ success: false, message: 'Account pending admin verification.' });
  next();
};

/* ownsResource — user owns the doc or is admin */
const ownsResource = (getOwnerId) => async (req, res, next) => {
  try {
    const ownerId = await getOwnerId(req);
    if (req.user.role === 'admin') return next();
    if (ownerId && ownerId.toString() === req.user._id.toString()) return next();
    return res.status(403).json({ success: false, message: 'You do not have access to this resource.' });
  } catch (err) { next(err); }
};

/* Role shortcuts */
const isFarmer             = restrictTo('farmer');
const isBuyer              = restrictTo('buyer');
const isTransporter        = restrictTo('transporter');
const isAdmin              = restrictTo('admin');
const isFarmerOrAdmin      = restrictTo('farmer', 'admin');
const isBuyerOrAdmin       = restrictTo('buyer',  'admin');
const isTransporterOrAdmin = restrictTo('transporter', 'admin');
const isAnyAuthenticated   = protect;

module.exports = {
  protect, restrictTo, requirePermission, requireVerified,
  ownsResource, isFarmer, isBuyer, isTransporter, isAdmin,
  isFarmerOrAdmin, isBuyerOrAdmin, isTransporterOrAdmin, isAnyAuthenticated,
};
