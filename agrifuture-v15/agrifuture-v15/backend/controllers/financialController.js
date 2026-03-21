const Financial = require('../models/Financial');
const audit = require('../services/auditService');

const getTransactions = async (req, res) => {
  try {
    const { type, category, paymentStatus, from, to, fieldId, search, page = 1, limit = 20 } = req.query;
    const q = { isDeleted: false };
    if (type) q.type = type;
    if (category) q.category = category;
    if (paymentStatus) q.paymentStatus = paymentStatus;
    if (fieldId) q.fieldId = fieldId;
    if (from || to) { q.date = {}; if (from) q.date.$gte = new Date(from); if (to) q.date.$lte = new Date(to); }
    if (search) q.$or = [{ description: { $regex: search, $options: 'i' } }, { vendor: { $regex: search, $options: 'i' } }];
    const [total, data] = await Promise.all([
      Financial.countDocuments(q),
      Financial.find(q).sort({ date: -1 }).skip((page - 1) * limit).limit(Number(limit)).populate('createdBy', 'name'),
    ]);
    res.json({ success: true, data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const createTransaction = async (req, res) => {
  try {
    const tx = await Financial.create({ ...req.body, createdBy: req.user.id });
    await audit.log({ userId: req.user.id, userName: req.user.name, action: 'create', resource: 'financial', resourceId: tx._id, resourceName: tx.description, req });
    res.status(201).json({ success: true, data: tx });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

const updateTransaction = async (req, res) => {
  try {
    const tx = await Financial.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!tx) return res.status(404).json({ success: false, message: 'Transaction not found.' });
    res.json({ success: true, data: tx });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

const deleteTransaction = async (req, res) => {
  try {
    await Financial.findByIdAndUpdate(req.params.id, { isDeleted: true });
    res.json({ success: true, message: 'Transaction deleted.' });
  } catch { res.status(500).json({ success: false, message: 'Delete failed.' }); }
};

const getAnalytics = async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const startOfYear = new Date(`${year}-01-01`);
    const endOfYear = new Date(`${year}-12-31`);

    const [monthlyRaw, byCategory, byField, totals] = await Promise.all([
      Financial.aggregate([
        { $match: { isDeleted: false, date: { $gte: startOfYear, $lte: endOfYear } } },
        { $group: { _id: { month: { $month: '$date' }, type: '$type' }, total: { $sum: '$amount' } } },
        { $sort: { '_id.month': 1 } },
      ]),
      Financial.aggregate([
        { $match: { isDeleted: false, date: { $gte: startOfYear } } },
        { $group: { _id: { type: '$type', category: '$category' }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),
      Financial.aggregate([
        { $match: { isDeleted: false, fieldName: { $ne: null } } },
        { $group: { _id: '$fieldName', income: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } }, expense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } } } },
      ]),
      Financial.aggregate([
        { $match: { isDeleted: false, date: { $gte: startOfYear } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]),
    ]);

    const monthMap = {};
    monthlyRaw.forEach(({ _id, total }) => {
      if (!monthMap[_id.month]) monthMap[_id.month] = { income: 0, expense: 0 };
      monthMap[_id.month][_id.type] = total;
    });
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const monthly = months.map((m, i) => ({
      month: m,
      income: monthMap[i + 1]?.income || 0,
      expense: monthMap[i + 1]?.expense || 0,
      profit: (monthMap[i + 1]?.income || 0) - (monthMap[i + 1]?.expense || 0),
    }));

    const totalIncome = totals.find(t => t._id === 'income')?.total || 0;
    const totalExpense = totals.find(t => t._id === 'expense')?.total || 0;

    res.json({ success: true, data: {
      monthly, byCategory, byField,
      summary: { totalIncome, totalExpense, netProfit: totalIncome - totalExpense, margin: totalIncome ? +((( totalIncome - totalExpense) / totalIncome) * 100).toFixed(1) : 0 }
    }});
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { getTransactions, createTransaction, updateTransaction, deleteTransaction, getAnalytics };
