// routes/fields.js
const express = require('express');
const r = express.Router();
const c = require('../controllers/fieldController');
const { protect, restrictTo } = require('../middlewares/auth');
r.use(protect);
r.get('/stats', c.getFieldStats);
r.route('/').get(c.getFields).post(restrictTo('manager', 'admin'), c.createField);
r.route('/:id').get(c.getField).patch(c.updateField).delete(restrictTo('manager', 'admin'), c.deleteField);
r.patch('/:id/grid', c.updateGridCell);
module.exports = r;
