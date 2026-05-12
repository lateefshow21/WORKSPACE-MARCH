const Harvest = require('../models/Harvest');
const Activity = require('../models/Activity');

const getHarvests = async (req, res) => {
  try {
    const { status, crop, fieldId, from, to, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (crop) query.crop = { $regex: crop, $options: 'i' };
    if (fieldId) query.fieldId = fieldId;
    if (from || to) {
      query.harvestDate = {};
      if (from) query.harvestDate.$gte = new Date(from);
      if (to) query.harvestDate.$lte = new Date(to);
    }
    const total = await Harvest.countDocuments(query);
    const harvests = await Harvest.find(query)
      .populate('assignedTo', 'name email')
      .sort({ harvestDate: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, data: harvests, pagination: { total, page: Number(page), limit: Number(limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createHarvest = async (req, res) => {
  try {
    const harvest = await Harvest.create({ ...req.body });
    await Activity.create({
      userId: req.user.id, type: 'harvest',
      title: `Harvest Logged: ${harvest.crop}`,
      message: `${harvest.quantity}kg of ${harvest.crop} from ${harvest.fieldName || 'unknown field'}.`,
      severity: 'success',
    });
    res.status(201).json({ success: true, data: harvest });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const updateHarvest = async (req, res) => {
  try {
    const harvest = await Harvest.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!harvest) return res.status(404).json({ success: false, message: 'Harvest not found.' });
    res.json({ success: true, data: harvest });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const deleteHarvest = async (req, res) => {
  try {
    await Harvest.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Harvest deleted.' });
  } catch {
    res.status(500).json({ success: false, message: 'Delete failed.' });
  }
};

const getHarvestAnalytics = async (req, res) => {
  try {
    const byMonth = await Harvest.aggregate([
      { $match: { status: 'completed' } },
      { $group: {
        _id: { month: { $month: '$harvestDate' }, year: { $year: '$harvestDate' } },
        total: { $sum: '$quantity' }, count: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    const byCrop = await Harvest.aggregate([
      { $group: { _id: '$crop', total: { $sum: '$quantity' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }, { $limit: 10 }
    ]);
    const totalKg = await Harvest.aggregate([{ $group: { _id: null, total: { $sum: '$quantity' } } }]);
    const totalValue = await Harvest.aggregate([{ $group: { _id: null, total: { $sum: '$totalValue' } } }]);

    res.json({ success: true, data: { byMonth, byCrop, totalKg: totalKg[0]?.total || 0, totalValue: totalValue[0]?.total || 0 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getHarvests, createHarvest, updateHarvest, deleteHarvest, getHarvestAnalytics };
