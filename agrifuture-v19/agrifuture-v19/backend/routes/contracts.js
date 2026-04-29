const express = require('express');
const router = express.Router();
const Contract = require('../models/Contract');
const { authenticateToken, requireRole } = require('../middlewares/auth');

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { type, status, search } = req.query;
    const q = {};
    if (type) q.type = type;
    if (status) q.status = status;
    if (search) q.$or = [{ title: new RegExp(search,'i') }, { counterpartyName: new RegExp(search,'i') }];
    const contracts = await Contract.find(q).sort({ createdAt: -1 });
    res.json({ contracts, total: contracts.length });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const contract = await Contract.findById(req.params.id);
    if (!contract) return res.status(404).json({ error: 'Not found' });
    res.json(contract);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const contract = new Contract({ ...req.body, createdBy: req.user.userId });
    if (!contract.totalValue) contract.totalValue = (contract.lines||[]).reduce((s,l) => s+(l.totalValue||0), 0);
    await contract.save();
    res.status(201).json(contract);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const contract = await Contract.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!contract) return res.status(404).json({ error: 'Not found' });
    res.json(contract);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const upd = { status, notes };
    if (status === 'active') upd.signedDate = new Date();
    const contract = await Contract.findByIdAndUpdate(req.params.id, upd, { new: true });
    if (!contract) return res.status(404).json({ error: 'Not found' });
    res.json(contract);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.delete('/:id', authenticateToken, requireRole(['admin','farm_manager']), async (req, res) => {
  try {
    await Contract.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/stats/summary', authenticateToken, async (req, res) => {
  try {
    const [total, active, expiring, valueResult] = await Promise.all([
      Contract.countDocuments(),
      Contract.countDocuments({ status: 'active' }),
      Contract.countDocuments({ status: 'active', endDate: { $lte: new Date(Date.now() + 30*86400000) } }),
      Contract.aggregate([{ $group: { _id: null, total: { $sum: '$totalValue' } } }]),
    ]);
    res.json({ total, active, expiring, totalValue: valueResult[0]?.total || 0 });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
