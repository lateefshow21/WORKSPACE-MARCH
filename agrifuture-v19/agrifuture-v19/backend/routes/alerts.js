'use strict';
const router = require('express').Router();

const mockRules = [
  { _id: 'r1', name: 'Low Soil Moisture Alert', category: 'sensor', condition: { metric: 'soil_moisture', operator: 'lt', threshold: 30 }, severity: 'warning', channels: ['email','push'], isActive: true, triggerCount: 4, lastTriggered: new Date(Date.now()-3600000*2) },
  { _id: 'r2', name: 'Critical Pest Outbreak', category: 'pest', condition: { metric: 'severity', operator: 'eq', threshold: 'critical' }, severity: 'critical', channels: ['email','sms','push','telegram'], isActive: true, triggerCount: 1, lastTriggered: new Date(Date.now()-3600000*24) },
  { _id: 'r3', name: 'Market Price Spike — Rice', category: 'market', condition: { metric: 'price_change_pct', operator: 'gte', threshold: 8 }, severity: 'info', channels: ['push'], isActive: true, triggerCount: 2 },
  { _id: 'r4', name: 'Overdue Invoice Alert', category: 'financial', condition: { metric: 'days_overdue', operator: 'gte', threshold: 7 }, severity: 'warning', channels: ['email'], isActive: true, triggerCount: 3 },
  { _id: 'r5', name: 'Equipment Battery Low', category: 'equipment', condition: { metric: 'battery_pct', operator: 'lt', threshold: 20 }, severity: 'warning', channels: ['push'], isActive: false, triggerCount: 0 },
];

const mockEvents = [
  { _id: 'e1', ruleName: 'Low Soil Moisture Alert', category: 'sensor', severity: 'warning', title: 'Soil Moisture Critical — Field M', message: 'Soil moisture in Field M dropped to 28% — below 30% threshold. Irrigation recommended.', fieldName: 'Field M', isRead: false, isAcknowledged: false, createdAt: new Date(Date.now()-3600000*2) },
  { _id: 'e2', ruleName: 'Critical Pest Outbreak', category: 'pest', severity: 'critical', title: '🚨 CRITICAL: Leaf Blight Outbreak — Field X', message: 'Leaf blight detected at critical severity on Field X. Immediate treatment required.', fieldName: 'Field X', isRead: false, isAcknowledged: false, createdAt: new Date(Date.now()-3600000*24) },
  { _id: 'e3', ruleName: 'Market Price Spike — Rice', category: 'market', severity: 'info', title: 'Rice Price Up 9.1% — Consider Selling', message: 'Rice price at Bodija Market increased 9.1% to ₦38,500/bag. AI recommends selling within 5 days.', isRead: true, isAcknowledged: false, createdAt: new Date(Date.now()-3600000*48) },
  { _id: 'e4', ruleName: 'Overdue Invoice Alert', category: 'financial', severity: 'warning', title: 'Invoice IT-009 Overdue by 30 Days', message: 'IrriTech Systems invoice for $450 is 30 days past due. Contact vendor immediately.', isRead: true, isAcknowledged: true, createdAt: new Date(Date.now()-3600000*72) },
];

router.get('/rules', (req, res) => res.json({ success: true, data: mockRules, total: mockRules.length }));
router.post('/rules', (req, res) => res.status(201).json({ success: true, data: { ...req.body, _id: Date.now().toString(), triggerCount: 0 }, message: 'Alert rule created.' }));
router.put('/rules/:id', (req, res) => res.json({ success: true, data: { ...mockRules.find(r=>r._id===req.params.id), ...req.body } }));
router.delete('/rules/:id', (req, res) => res.json({ success: true, message: 'Alert rule deleted.' }));
router.patch('/rules/:id/toggle', (req, res) => res.json({ success: true, data: { toggled: true } }));

router.get('/events', (req, res) => res.json({ success: true, data: mockEvents, total: mockEvents.length, unread: mockEvents.filter(e => !e.isRead).length }));
router.patch('/events/:id/read', (req, res) => res.json({ success: true }));
router.patch('/events/:id/acknowledge', (req, res) => res.json({ success: true }));
router.patch('/events/read-all', (req, res) => res.json({ success: true, message: 'All alerts marked as read.' }));
router.get('/stats', (req, res) => res.json({ success: true, data: { total: mockEvents.length, unread: 2, critical: 1, warning: 2, info: 1, rules: mockRules.length, activeRules: mockRules.filter(r=>r.isActive).length } }));

module.exports = router;
