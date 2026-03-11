const router = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const Equipment = require('../models/Equipment');

// GET all equipment
router.get('/', protect, async (req, res) => {
  try {
    const { status, type, search, sort = '-createdAt' } = req.query;
    const query = { isArchived: false };
    if (status) query.status = status;
    if (type) query.type = type;
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { model: { $regex: search, $options: 'i' } }];
    const equipment = await Equipment.find(query).populate('assignedTo', 'name email').sort(sort).lean();
    res.json({ success: true, data: equipment, count: equipment.length });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST create
router.post('/', protect, restrictTo('manager', 'admin'), async (req, res) => {
  try {
    const eq = await Equipment.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json({ success: true, data: eq });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// PATCH update
router.patch('/:id', protect, restrictTo('manager', 'admin'), async (req, res) => {
  try {
    const eq = await Equipment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!eq) return res.status(404).json({ success: false, message: 'Equipment not found' });
    res.json({ success: true, data: eq });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// POST add maintenance log
router.post('/:id/maintenance', protect, async (req, res) => {
  try {
    const eq = await Equipment.findById(req.params.id);
    if (!eq) return res.status(404).json({ success: false, message: 'Equipment not found' });
    eq.maintenanceLogs.push(req.body);
    if (req.body.date) eq.lastMaintenance = req.body.date;
    if (req.body.nextServiceDue) eq.nextMaintenance = req.body.nextServiceDue;
    await eq.save();
    res.json({ success: true, data: eq });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// POST add fuel log
router.post('/:id/fuel', protect, async (req, res) => {
  try {
    const eq = await Equipment.findById(req.params.id);
    if (!eq) return res.status(404).json({ success: false, message: 'Equipment not found' });
    eq.fuelLogs.push(req.body);
    await eq.save();
    res.json({ success: true, data: eq });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// DELETE
router.delete('/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    await Equipment.findByIdAndUpdate(req.params.id, { isArchived: true });
    res.json({ success: true, message: 'Equipment archived' });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

module.exports = router;
