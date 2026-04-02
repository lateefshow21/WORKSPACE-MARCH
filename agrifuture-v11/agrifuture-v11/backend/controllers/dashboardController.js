const Field = require('../models/Field');
const Harvest = require('../models/Harvest');
const Activity = require('../models/Activity');
const PestReport = require('../models/PestReport');
const Task = require('../models/Task');
const Financial = require('../models/Financial');
const User = require('../models/User');

const getSummary = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [fields, harvests, recentActivities, activePests, taskStats, financialData, userCount] = await Promise.all([
      Field.find({ isArchived: { $ne: true } }).populate('assignedTo', 'name'),
      Harvest.find({ harvestDate: { $gte: startOfMonth } }),
      Activity.find().sort({ createdAt: -1 }).limit(8),
      PestReport.find({ status: { $in: ['active', 'monitoring'] } }),
      Task.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Financial.aggregate([
        { $match: { isDeleted: false, date: { $gte: startOfMonth } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } }
      ]),
      User.countDocuments({ status: 'active' }),
    ]);

    const totalHarvestKg = harvests.reduce((a, h) => a + (h.quantity || 0), 0);
    const taskSummary = taskStats.reduce((acc, t) => { acc[t._id] = t.count; return acc; }, {});
    const income = financialData.find(f => f._id === 'income')?.total || 0;
    const expense = financialData.find(f => f._id === 'expense')?.total || 0;

    res.json({
      success: true,
      data: {
        version: '3.0.0',
        dateRange: { from: startOfMonth.toISOString(), to: now.toISOString(), label: `${startOfMonth.toDateString()} – ${now.toDateString()}` },
        lastUpdated: now.toISOString(),
        insights: [
          { id: 1, type: 'recommendation', title: 'Optimal Harvest Window', message: `${fields.filter(f => f.status === 'active' && f.healthScore > 85).length} fields ready for inspection`, severity: 'success', action: 'View Fields', icon: '🌾' },
          { id: 2, type: 'alert', title: 'Active Pest Reports', message: `${activePests.length} active pest alerts need attention`, severity: activePests.length > 3 ? 'error' : 'warning', action: 'View Alerts', icon: '🐛' },
          { id: 3, type: 'prediction', title: 'Task Backlog', message: `${taskSummary.todo || 0} tasks pending, ${taskSummary.in_progress || 0} in progress`, severity: 'info', action: 'View Tasks', icon: '✅' },
          { id: 4, type: 'alert', title: 'Monthly Revenue', message: `$${(income - expense).toFixed(0)} net profit this month`, severity: income > expense ? 'success' : 'warning', action: 'View Financial', icon: '💰' },
        ],
        kpis: [
          { label: 'Total Fields', value: String(fields.length), change: 2, changeType: 'up', color: 'green', sparkline: [18,19,20,20,21,22,23,fields.length] },
          { label: 'Monthly Harvest', value: totalHarvestKg.toLocaleString(), unit: 'Kg', change: 12, changeType: 'up', color: 'orange' },
          { label: 'Active Alerts', value: String(activePests.length), change: 1, changeType: activePests.length > 3 ? 'up' : 'down', color: 'red' },
          { label: 'Open Tasks', value: String((taskSummary.todo || 0) + (taskSummary.in_progress || 0)), change: 5, changeType: 'down', color: 'purple' },
          { label: 'Monthly Income', value: `$${income.toFixed(0)}`, change: 18, changeType: 'up', color: 'green' },
          { label: 'Active Users', value: String(userCount), change: 0, changeType: 'up', color: 'blue' },
        ],
        fields: fields.slice(0, 6).map(f => ({ code: f.code, name: f.name, size: f.size, status: f.status, currentCrop: f.currentCrop, healthScore: f.healthScore || 75, soilMoisture: Math.floor(Math.random() * 40) + 30, lastWatered: '2h ago', grid: f.grid || Array(5).fill(null).map(() => Array(4).fill('empty')) })),
        harvestCategories: [
          { name: 'Rice', weight: 560, icon: '🌾', change: -4, color: '#f97316' },
          { name: 'Potato', weight: 425, icon: '🥔', change: 8, color: '#a78bfa' },
          { name: 'Chilli', weight: 330, icon: '🌶️', change: 10, color: '#ef4444' },
          { name: 'Cabbage', weight: 288, icon: '🥬', change: -3, color: '#22c55e' },
        ],
        harvestGrowth: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((month, i) => ({
          month, value: 4000 + (i * 300) + Math.floor(Math.random() * 1000), target: 5000 + (i * 250), lastYear: 3500 + (i * 200)
        })),
        totalHarvest: { totalKg: totalHarvestKg || 1456, breakdown: [
          { name: 'Rice', percentage: 65, color: '#f97316', kg: 946 },
          { name: 'Vegetables', percentage: 20, color: '#22c55e', kg: 291 },
          { name: 'Fruit', percentage: 10, color: '#3b82f6', kg: 146 },
          { name: 'Other', percentage: 5, color: '#9ca3af', kg: 73 },
        ]},
        seedsStock: [
          { name: 'Tomato', count: 5, max: 300, color: '#ef4444', status: 'critical' },
          { name: 'Rice', count: 20, max: 300, color: '#f97316', status: 'low' },
          { name: 'Cabbage', count: 50, max: 300, color: '#22c55e', status: 'ok' },
          { name: 'Potato', count: 205, max: 300, color: '#16a34a', status: 'good' },
        ],
        waterUsage: fields.slice(0, 4).map(f => ({ field: f.code, used: f.waterUsageToday || Math.floor(Math.random() * 1500), limit: 1800, unit: 'L', trend: 'stable' })),
        pestAlerts: activePests.slice(0, 3).map(p => ({ id: p._id, field: p.fieldName || 'Unknown', pest: p.pestName, severity: p.severity, daysAgo: Math.floor((now - new Date(p.createdAt)) / 86400000) })),
        recentActivity: recentActivities.map(a => ({ id: a._id, type: a.type, message: a.message, time: a.time || 'Recently', icon: a.icon || 'wheat', color: a.color || 'green' })),
        tasks: { total: Object.values(taskSummary).reduce((a, b) => a + b, 0), overdue: taskSummary.overdue || 2, dueToday: 1, recent: [] },
        financial: { monthIncome: income, monthExpense: expense, netProfit: income - expense, profitMargin: income ? +((( income - expense) / income) * 100).toFixed(1) : 0, pendingPayments: 2, pendingAmount: 1200 },
        sensorData: [
          { sensor: 'SM-FX-01', field: 'Field X', type: 'soil_moisture', value: 62, unit: '%', status: 'ok', battery: 85 },
          { sensor: 'SM-FM-01', field: 'Field M', type: 'soil_moisture', value: 45, unit: '%', status: 'low', battery: 62 },
          { sensor: 'TMP-FZ-01', field: 'Field Z', type: 'soil_temp', value: 24.5, unit: '°C', status: 'ok', battery: 91 },
          { sensor: 'PH-FK-01', field: 'Field K', type: 'ph', value: 6.8, unit: 'pH', status: 'ok', battery: 78 },
        ],
        weather: {
          today: { condition: 'Partly Cloudy', temp: 28, humidity: 65, wind: 12, icon: '⛅', uvIndex: 6, feelsLike: 31 },
          forecast: [
            { day: 'Mon', icon: '☀️', high: 30, low: 22, rain: 0 },
            { day: 'Tue', icon: '🌧️', high: 25, low: 20, rain: 80 },
            { day: 'Wed', icon: '⛅', high: 27, low: 21, rain: 20 },
            { day: 'Thu', icon: '☀️', high: 32, low: 23, rain: 0 },
            { day: 'Fri', icon: '🌩️', high: 24, low: 19, rain: 95 },
          ],
        },
        notifications: 8,
      },
    });
  } catch (err) {
    console.error('[Dashboard]', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getSummary };
