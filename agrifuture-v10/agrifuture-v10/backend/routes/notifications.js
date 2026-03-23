const router = require('express').Router();
const { protect } = require('../middlewares/auth');
const Notification = require('../models/Notification');

router.get('/', protect, async (req, res) => {
  try {
    const { unread, limit = 20, page = 1 } = req.query;
    const query = { userId: req.user.id };
    if (unread === 'true') query.isRead = false;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(query).sort('-createdAt').limit(parseInt(limit)).skip(skip),
      Notification.countDocuments(query),
      Notification.countDocuments({ userId: req.user.id, isRead: false }),
    ]);
    res.json({ success: true, data: notifications, total, unreadCount, page: parseInt(page) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/:id/read', protect, async (req, res) => {
  try {
    await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { isRead: true, readAt: new Date() });
    res.json({ success: true });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

router.patch('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user.id, isRead: false }, { isRead: true, readAt: new Date() });
    res.json({ success: true });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

module.exports = router;
