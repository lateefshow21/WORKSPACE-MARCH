const r = require('express').Router();
const c = require('../controllers/auditController');
const { protect, restrictTo } = require('../middlewares/auth');
r.use(protect, restrictTo('manager', 'admin'));
r.get('/', c.getAuditLogs);
r.get('/stats', c.getAuditStats);
module.exports = r;
