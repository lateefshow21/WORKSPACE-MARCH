const router = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const Field = require('../models/Field');
const Harvest = require('../models/Harvest');
const Financial = require('../models/Financial');
const PestReport = require('../models/PestReport');
const Equipment = require('../models/Equipment');
const Task = require('../models/Task');

// Farm performance report
router.get('/farm-performance', protect, async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31, 23, 59, 59);

    const [harvests, income, expenses, pests, tasks, fields] = await Promise.all([
      Harvest.find({ harvestDate: { $gte: start, $lte: end }, status: 'completed' }),
      Financial.find({ type: 'income', date: { $gte: start, $lte: end }, isDeleted: false }),
      Financial.find({ type: 'expense', date: { $gte: start, $lte: end }, isDeleted: false }),
      PestReport.find({ createdAt: { $gte: start, $lte: end } }),
      Task.find({ createdAt: { $gte: start, $lte: end } }),
      Field.find({ isArchived: false }),
    ]);

    const totalIncome = income.reduce((s, f) => s + f.amount, 0);
    const totalExpense = expenses.reduce((s, f) => s + f.amount, 0);
    const totalHarvest = harvests.reduce((s, h) => s + h.quantity, 0);

    const monthlyData = Array.from({ length: 12 }, (_, i) => {
      const m = i + 1;
      const mHarvests = harvests.filter(h => new Date(h.harvestDate).getMonth() + 1 === m);
      const mIncome = income.filter(f => new Date(f.date).getMonth() + 1 === m);
      const mExpenses = expenses.filter(f => new Date(f.date).getMonth() + 1 === m);
      return {
        month: new Date(year, i, 1).toLocaleString('en-US', { month: 'short' }),
        harvest: mHarvests.reduce((s, h) => s + h.quantity, 0),
        income: mIncome.reduce((s, f) => s + f.amount, 0),
        expense: mExpenses.reduce((s, f) => s + f.amount, 0),
        profit: mIncome.reduce((s, f) => s + f.amount, 0) - mExpenses.reduce((s, f) => s + f.amount, 0),
      };
    });

    res.json({
      success: true,
      data: {
        year: parseInt(year),
        summary: {
          totalHarvestKg: totalHarvest,
          totalIncome, totalExpense,
          netProfit: totalIncome - totalExpense,
          profitMargin: totalIncome ? +((totalIncome - totalExpense) / totalIncome * 100).toFixed(1) : 0,
          activeFields: fields.filter(f => f.status === 'active').length,
          totalFields: fields.length,
          totalPestReports: pests.length,
          resolvedPests: pests.filter(p => p.status === 'resolved').length,
          totalTasks: tasks.length,
          completedTasks: tasks.filter(t => t.status === 'done').length,
        },
        monthly: monthlyData,
        topCrops: Object.entries(harvests.reduce((acc, h) => { acc[h.crop] = (acc[h.crop] || 0) + h.quantity; return acc; }, {})).map(([crop, qty]) => ({ crop, qty })).sort((a, b) => b.qty - a.qty).slice(0, 5),
      },
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
