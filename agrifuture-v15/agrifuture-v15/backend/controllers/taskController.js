const Task = require('../models/Task');
const audit = require('../services/auditService');

const getTasks = async (req, res) => {
  try {
    const { status, priority, type, fieldId, assignedTo, search, page = 1, limit = 50, view = 'list', sortBy = 'dueDate', sortDir = 1 } = req.query;
    const q = {};
    if (status) q.status = status;
    if (priority) q.priority = priority;
    if (type) q.type = type;
    if (fieldId) q.fieldId = fieldId;
    if (assignedTo) q.assignedTo = assignedTo;
    if (search) q.title = { $regex: search, $options: 'i' };
    const total = await Task.countDocuments(q);
    const tasks = await Task.find(q)
      .populate('assignedTo', 'name avatar role')
      .populate('createdBy', 'name')
      .sort({ priority: -1, dueDate: 1, position: 1 })
      .skip((page - 1) * limit).limit(Number(limit));
    if (view === 'kanban') {
      const kanban = { todo: [], in_progress: [], review: [], done: [], cancelled: [] };
      tasks.forEach(t => { if (kanban[t.status]) kanban[t.status].push(t); });
      return res.json({ success: true, data: kanban, total });
    }
    res.json({ success: true, data: tasks, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
const createTask = async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, createdBy: req.user.id });
    await audit.log({ userId: req.user.id, userName: req.user.name, action: 'create', resource: 'task', resourceId: task._id, resourceName: task.title, req });
    res.status(201).json({ success: true, data: task });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};
const updateTask = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.body.status === 'done') updates.completedAt = new Date();
    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).populate('assignedTo', 'name avatar');
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, data: task });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    await audit.log({ userId: req.user.id, action: 'delete', resource: 'task', resourceId: req.params.id, resourceName: task?.title, req });
    res.json({ success: true, message: 'Task deleted.' });
  } catch { res.status(500).json({ success: false, message: 'Delete failed.' }); }
};
const addComment = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id,
      { $push: { comments: { userId: req.user.id, userName: req.user.name, text: req.body.text } } },
      { new: true }).populate('assignedTo', 'name avatar');
    res.json({ success: true, data: task });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};
const toggleChecklist = async (req, res) => {
  try {
    const { itemId, done } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    const item = task.checklist.id(itemId);
    if (item) { item.done = done; item.doneAt = done ? new Date() : null; }
    await task.save();
    res.json({ success: true, data: task });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};
const bulkUpdate = async (req, res) => {
  try {
    const { ids, updates } = req.body;
    await Task.updateMany({ _id: { $in: ids } }, updates);
    res.json({ success: true, message: `${ids.length} tasks updated.` });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};
const reorderKanban = async (req, res) => {
  try {
    const { updates } = req.body;
    await Promise.all(updates.map(u => Task.findByIdAndUpdate(u.id, { status: u.status, position: u.position })));
    res.json({ success: true });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};
const getStats = async (req, res) => {
  try {
    const [byStatus, byPriority, overdue] = await Promise.all([
      Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Task.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Task.countDocuments({ status: { $nin: ['done','cancelled'] }, dueDate: { $lt: new Date() } }),
    ]);
    res.json({ success: true, data: { byStatus, byPriority, overdue } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
module.exports = { getTasks, createTask, updateTask, deleteTask, addComment, toggleChecklist, bulkUpdate, reorderKanban, getStats };
