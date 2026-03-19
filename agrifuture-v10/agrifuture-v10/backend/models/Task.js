const mongoose = require('mongoose');

const checklistItemSchema = new mongoose.Schema({
  text: { type: String, required: true },
  done: { type: Boolean, default: false },
  doneAt: Date,
  doneBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  order: Number,
});

const commentSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, maxlength: 2000 },
  attachments: [String],
  edited: { type: Boolean, default: false },
  editedAt: Date,
}, { timestamps: true });

const timeLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  startTime: Date,
  endTime: Date,
  durationMinutes: Number,
  description: String,
}, { timestamps: true });

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, maxlength: 5000 },
  status: { type: String, enum: ['backlog', 'todo', 'in_progress', 'review', 'done', 'cancelled'], default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  type: { type: String, enum: ['planting', 'irrigation', 'harvesting', 'maintenance', 'inspection', 'spraying', 'fertilizing', 'soil_test', 'equipment', 'admin', 'general'], default: 'general' },
  fieldName: String,
  fieldId: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  dueDate: Date,
  startDate: Date,
  completedAt: Date,
  estimatedHours: Number,
  actualHours: Number,
  position: { type: Number, default: 0 },
  checklist: [checklistItemSchema],
  comments: [commentSchema],
  timeLogs: [timeLogSchema],
  attachments: [{ name: String, url: String, size: Number, type: String }],
  labels: [String],
  dependsOn: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
  blockedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
  parentTask: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
  subtasks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
  isRecurring: { type: Boolean, default: false },
  recurringPattern: {
    frequency: { type: String, enum: ['daily', 'weekly', 'biweekly', 'monthly'] },
    days: [String],
    endsAt: Date,
  },
  watchers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  storyPoints: Number,
  sprintId: String,
  externalId: String,
}, { timestamps: true });

taskSchema.index({ status: 1, position: 1 });
taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ dueDate: 1, status: 1 });
taskSchema.index({ fieldId: 1 });
taskSchema.index({ createdAt: -1 });

taskSchema.virtual('checklistProgress').get(function () {
  if (!this.checklist?.length) return { done: 0, total: 0, pct: 0 };
  const done = this.checklist.filter(i => i.done).length;
  return { done, total: this.checklist.length, pct: Math.round((done / this.checklist.length) * 100) };
});

taskSchema.virtual('isOverdue').get(function () {
  return this.dueDate && this.dueDate < new Date() && !['done', 'cancelled'].includes(this.status);
});

taskSchema.virtual('totalTimeLogged').get(function () {
  return this.timeLogs?.reduce((sum, l) => sum + (l.durationMinutes || 0), 0) || 0;
});

taskSchema.pre('save', function (next) {
  if (this.isModified('status') && this.status === 'done' && !this.completedAt) {
    this.completedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Task', taskSchema);
