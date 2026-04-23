const Field = require('../models/Field');
const Activity = require('../models/Activity');

// ── Get All Fields ─────────────────────────────────────────────────────────────
const getFields = async (req, res) => {
  try {
    const { status, soilType, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (soilType) query.soilType = soilType;
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } },
      { currentCrop: { $regex: search, $options: 'i' } },
    ];

    const total = await Field.countDocuments(query);
    const fields = await Field.find(query)
      .populate('assignedTo', 'name email avatar role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, data: fields, pagination: { total, page: Number(page), limit: Number(limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── Get Single Field ───────────────────────────────────────────────────────────
const getField = async (req, res) => {
  try {
    const field = await Field.findById(req.params.id).populate('assignedTo', 'name email avatar role');
    if (!field) return res.status(404).json({ success: false, message: 'Field not found.' });
    res.json({ success: true, data: field });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch field.' });
  }
};

// ── Create Field ───────────────────────────────────────────────────────────────
const createField = async (req, res) => {
  try {
    const field = await Field.create({ ...req.body });
    await Activity.create({
      userId: req.user.id, type: 'field_update',
      title: `Field "${field.name}" Created`,
      message: `New field (${field.size} ha, ${field.soilType} soil) added.`,
      severity: 'success',
    });
    res.status(201).json({ success: true, data: field });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ── Update Field ───────────────────────────────────────────────────────────────
const updateField = async (req, res) => {
  try {
    const field = await Field.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!field) return res.status(404).json({ success: false, message: 'Field not found.' });
    res.json({ success: true, data: field });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ── Delete Field ───────────────────────────────────────────────────────────────
const deleteField = async (req, res) => {
  try {
    await Field.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Field deleted.' });
  } catch {
    res.status(500).json({ success: false, message: 'Delete failed.' });
  }
};

// ── Update Grid Cell ───────────────────────────────────────────────────────────
const updateGridCell = async (req, res) => {
  try {
    const { row, col, status } = req.body;
    const field = await Field.findById(req.params.id);
    if (!field) return res.status(404).json({ success: false, message: 'Field not found.' });

    if (!field.grid[row]) return res.status(400).json({ success: false, message: 'Invalid row.' });
    field.grid[row][col] = status;
    field.markModified('grid');
    await field.save();
    res.json({ success: true, data: field });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ── Get Field Stats ────────────────────────────────────────────────────────────
const getFieldStats = async (req, res) => {
  try {
    const total = await Field.countDocuments();
    const byStatus = await Field.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    const avgHealth = await Field.aggregate([{ $group: { _id: null, avg: { $avg: '$healthScore' } } }]);
    const totalArea = await Field.aggregate([{ $group: { _id: null, total: { $sum: '$size' } } }]);

    res.json({
      success: true,
      data: {
        total,
        byStatus: byStatus.reduce((a, s) => ({ ...a, [s._id]: s.count }), {}),
        avgHealthScore: avgHealth[0]?.avg?.toFixed(1) || 0,
        totalAreaHa: totalArea[0]?.total || 0,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getFields, getField, createField, updateField, deleteField, updateGridCell, getFieldStats };
