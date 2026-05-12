const Activity = require('../models/Activity');

const getActivities = async (req, res) => {
  try {
    const { limit = 20, unreadOnly } = req.query;
    const query = { userId: req.user.id };
    if (unreadOnly === 'true') query.read = false;
    const activities = await Activity.find(query).sort({ createdAt: -1 }).limit(Number(limit));
    const unreadCount = await Activity.countDocuments({ userId: req.user.id, read: false });
    res.json({ success: true, data: activities, unreadCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const markAllRead = async (req, res) => {
  try {
    await Activity.updateMany({ userId: req.user.id, read: false }, { read: true });
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const markRead = async (req, res) => {
  try {
    await Activity.findByIdAndUpdate(req.params.id, { read: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteActivity = async (req, res) => {
  try {
    await Activity.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getActivities, markAllRead, markRead, deleteActivity };
