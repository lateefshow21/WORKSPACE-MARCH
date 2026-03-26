const express = require('express');
const router = express.Router();
const FarmFinancing = require('../models/FarmFinancing');
const { auth } = require('../middlewares/auth');

// GET all financing applications
router.get('/', auth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.type) filter.applicationType = req.query.type;
    const apps = await FarmFinancing.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: apps });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single application
router.get('/:id', auth, async (req, res) => {
  try {
    const app = await FarmFinancing.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST create application
router.post('/', auth, async (req, res) => {
  try {
    const body = req.body;
    // Auto-calculate repayment if terms provided
    if (body.approvedAmount && body.interestRate && body.termMonths) {
      const r = (body.interestRate / 100) / 12;
      const n = body.termMonths;
      const pmt = r === 0 ? body.approvedAmount / n : (body.approvedAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      body.monthlyPayment = Math.round(pmt * 100) / 100;
      body.totalRepayable = Math.round(pmt * n * 100) / 100;
      body.totalInterest = Math.round((pmt * n - body.approvedAmount) * 100) / 100;
    }
    const app = new FarmFinancing({ ...body, farmId: req.user?.farmId });
    await app.save();
    res.status(201).json({ success: true, data: app });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PATCH update application
router.patch('/:id', auth, async (req, res) => {
  try {
    const app = await FarmFinancing.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!app) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST log repayment
router.post('/:id/repayment', auth, async (req, res) => {
  try {
    const { amount } = req.body;
    const app = await FarmFinancing.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, error: 'Not found' });
    app.amountRepaid = (app.amountRepaid || 0) + amount;
    app.amountOutstanding = (app.approvedAmount || app.amount) - app.amountRepaid;
    if (app.amountOutstanding <= 0) { app.status = 'closed'; app.amountOutstanding = 0; }
    await app.save();
    res.json({ success: true, data: app, message: `Repayment of $${amount} logged` });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// GET portfolio summary
router.get('/summary/portfolio', auth, async (req, res) => {
  try {
    const apps = await FarmFinancing.find();
    const active = apps.filter(a => ['approved', 'disbursed', 'repaying'].includes(a.status));
    const totalBorrowed = active.reduce((s, a) => s + (a.approvedAmount || a.amount || 0), 0);
    const totalOutstanding = active.reduce((s, a) => s + (a.amountOutstanding || 0), 0);
    const totalRepaid = active.reduce((s, a) => s + (a.amountRepaid || 0), 0);
    res.json({ success: true, data: { totalApplications: apps.length, activeLoans: active.length, totalBorrowed, totalOutstanding, totalRepaid } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE
router.delete('/:id', auth, async (req, res) => {
  try {
    await FarmFinancing.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
