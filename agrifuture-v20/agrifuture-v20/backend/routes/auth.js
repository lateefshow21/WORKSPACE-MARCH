'use strict';
const router = require('express').Router();
const { protect } = require('../middlewares/auth');
const ctrl = require('../controllers/authController');

router.post('/register',         ctrl.register);
router.post('/login',            ctrl.login);
router.post('/logout',           ctrl.logout);
router.post('/refresh',          ctrl.refreshToken);
router.post('/forgot-password',  ctrl.forgotPassword);
router.post('/reset-password',   ctrl.resetPassword);
router.use(protect);
router.get('/me',                ctrl.getMe);
router.get('/check',             ctrl.checkAuth);
router.patch('/update-profile',  ctrl.updateProfile);
router.patch('/change-password', ctrl.changePassword);
router.post('/onboarding',       ctrl.onboarding);

module.exports = router;
