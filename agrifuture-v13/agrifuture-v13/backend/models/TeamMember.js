const mongoose = require('mongoose');
const performanceSchema = new mongoose.Schema({
  period: String,
  tasksCompleted: Number,
  hoursLogged: Number,
  efficiency: Number,
  rating: { type: Number, min: 1, max: 5 },
  notes: String,
}, { _id: false });

const teamMemberSchema = new mongoose.Schema({
  farm: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true, trim: true },
  email: { type: String, lowercase: true, trim: true },
  phone: String,
  role: { type: String, required: true, enum: ['Farm Manager','Agronomist','Field Worker','Irrigation Specialist','Equipment Operator','Accountant','Driver','Security','Other'] },
  department: String,
  employeeId: { type: String, unique: true, sparse: true },
  status: { type: String, enum: ['active','inactive','on_leave','terminated'], default: 'active' },
  hireDate: Date,
  salary: Number,
  salaryCurrency: { type: String, default: 'USD' },
  assignedFields: [String],
  skills: [String],
  certifications: [{ name: String, issuer: String, date: Date, expiry: Date }],
  attendance: { present: Number, absent: Number, late: Number },
  performanceHistory: [performanceSchema],
  emergencyContact: { name: String, relationship: String, phone: String },
  notes: String,
}, { timestamps: true });
teamMemberSchema.index({ farm: 1, status: 1 });
module.exports = mongoose.models.TeamMember || mongoose.model('TeamMember', teamMemberSchema);
