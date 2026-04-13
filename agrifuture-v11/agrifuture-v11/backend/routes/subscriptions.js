'use strict';
const router = require('express').Router();

const plans = {
  starter:      { name: 'Starter', price: 29, annual: 290, fields: 5, users: 2, storage: '5GB', ai: false, drones: false, blockchain: false, support: 'email' },
  professional: { name: 'Professional', price: 79, annual: 790, fields: 25, users: 10, storage: '50GB', ai: true, drones: true, blockchain: false, support: 'priority' },
  enterprise:   { name: 'Enterprise', price: 199, annual: 1990, fields: -1, users: -1, storage: 'Unlimited', ai: true, drones: true, blockchain: true, support: '24/7 dedicated' },
};

const mockSub = {
  _id: 'sub_1', plan: 'professional', status: 'active', billingCycle: 'monthly', price: 79, currency: 'USD',
  features: [{ name: 'Fields', enabled: true, limit: 25, used: 6 },{ name: 'Users', enabled: true, limit: 10, used: 3 },{ name: 'AI Advisor', enabled: true },{ name: 'Drone Integration', enabled: true },{ name: 'API Calls', enabled: true, limit: 10000, used: 2840 }],
  nextBillingDate: new Date(Date.now() + 86400000*18),
  apiUsage: { callsThisMonth: 2840, callsLimit: 10000 },
};

router.get('/current', (req, res) => res.json({ success: true, data: mockSub }));
router.get('/plans', (req, res) => res.json({ success: true, data: plans }));
router.post('/upgrade', (req, res) => res.json({ success: true, data: { ...mockSub, plan: req.body.plan }, message: 'Plan upgraded successfully.' }));
router.post('/cancel', (req, res) => res.json({ success: true, data: { status: 'cancelled' }, message: 'Subscription cancelled.' }));
router.get('/usage', (req, res) => res.json({ success: true, data: mockSub.apiUsage }));
router.get('/invoices', (req, res) => res.json({ success: true, data: [{ invoiceId: 'INV-2023-10', amount: 79, date: new Date(Date.now()-86400000*30), status: 'paid' },{ invoiceId: 'INV-2023-09', amount: 79, date: new Date(Date.now()-86400000*60), status: 'paid' }] }));

module.exports = router;
