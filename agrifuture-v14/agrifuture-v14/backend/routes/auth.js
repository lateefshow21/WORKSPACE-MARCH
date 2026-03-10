'use strict';
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/authController');
const { protect, restrictTo, rateLimit } = require('../middlewares/auth');

// ── Public routes ─────────────────────────────────────────────────
router.post('/register',                  rateLimit, ctrl.register);
router.post('/login',                     rateLimit, ctrl.login);
router.post('/refresh',                              ctrl.refreshToken);
router.post('/forgot-password',           rateLimit, ctrl.forgotPassword);
router.patch('/reset-password/:token',              ctrl.resetPassword);

// ── Authenticated routes ──────────────────────────────────────────
router.use(protect);
router.post('/logout',                              ctrl.logout);
router.get('/me',                                   ctrl.getMe);
router.patch('/me',                                 ctrl.updateProfile);
router.patch('/me/onboarding',                      ctrl.completeOnboarding);
router.patch('/change-password',                    ctrl.changePassword);

// ── Admin-only routes ─────────────────────────────────────────────
router.use(restrictTo('admin'));
router.get('/users',                                ctrl.getAllUsers);
router.get('/users/stats',                          ctrl.getRoleStats);
router.get('/users/:id',                            ctrl.getUserById);
router.patch('/users/:id/status',                   ctrl.updateUserStatus);
router.patch('/users/:id/verify',                   ctrl.verifyUserProfile);
router.patch('/users/:id/permissions',              ctrl.updatePermissions);
router.delete('/users/:id',                         ctrl.deleteUser);

module.exports = router;
