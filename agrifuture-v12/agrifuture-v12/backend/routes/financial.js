const r = require('express').Router();
const c = require('../controllers/financialController');
const { protect, restrictTo } = require('../middlewares/auth');
r.use(protect);
r.get('/analytics', c.getAnalytics);
r.route('/').get(c.getTransactions).post(c.createTransaction);
r.route('/:id').patch(c.updateTransaction).delete(c.deleteTransaction);
module.exports = r;
