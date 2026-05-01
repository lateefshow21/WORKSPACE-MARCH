// routes/auth.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/authController');
const { protect, restrictTo, rateLimit } = require('../middlewares/auth');

router.post('/register', rateLimit, ctrl.register);
router.post('/login', rateLimit, ctrl.login);
router.post('/refresh', ctrl.refreshToken);
router.post('/logout', protect, ctrl.logout);
router.get('/me', protect, ctrl.getMe);
router.patch('/me', protect, ctrl.updateProfile);
router.patch('/change-password', protect, ctrl.changePassword);
router.post('/forgot-password', ctrl.forgotPassword);
router.patch('/reset-password/:token', ctrl.resetPassword);

// User management (manager/admin only)
router.get('/users', protect, restrictTo('manager', 'admin'), ctrl.getAllUsers);
router.patch('/users/:id', protect, restrictTo('manager', 'admin'), ctrl.updateUserStatus);
router.delete('/users/:id', protect, restrictTo('admin'), ctrl.deleteUser);

module.exports = router;
