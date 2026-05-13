const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['harvest', 'field_update', 'pest_report', 'water_alert', 'login', 'user_added', 'system'],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String },
    read: { type: Boolean, default: false },
    icon: { type: String, default: 'bell' },
    severity: { type: String, enum: ['info', 'success', 'warning', 'error'], default: 'info' },
    link: { type: String, default: null },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', activitySchema);
