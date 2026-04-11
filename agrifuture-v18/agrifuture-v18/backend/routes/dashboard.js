'use strict';
const router = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const dash = require('../controllers/dashboardController');

router.use(protect);
router.get('/',            dash.auto);
router.get('/farmer',      restrictTo('farmer','admin'),      dash.farmerDashboard);
router.get('/buyer',       restrictTo('buyer','admin'),       dash.buyerDashboard);
router.get('/transporter', restrictTo('transporter','admin'), dash.transporterDashboard);
router.get('/admin',       restrictTo('admin'),               dash.adminDashboard);

module.exports = router;
