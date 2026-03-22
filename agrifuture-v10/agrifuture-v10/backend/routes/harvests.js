// routes/harvests.js
const express = require('express');
const r = express.Router();
const c = require('../controllers/harvestController');
const { protect } = require('../middlewares/auth');
r.use(protect);
r.get('/analytics', c.getHarvestAnalytics);
r.route('/').get(c.getHarvests).post(c.createHarvest);
r.route('/:id').patch(c.updateHarvest).delete(c.deleteHarvest);
module.exports = r;
