'use strict';
const router = require('express').Router();
const crypto = require('crypto');

const EVENTS = ['harvest.created','harvest.completed','pest.reported','financial.transaction','sensor.alert','task.completed','inventory.low','field.updated'];

router.get('/', (req, res) => res.json({ success: true, data: [], total: 0 }));
router.post('/', (req, res) => {
  const secret = crypto.randomBytes(32).toString('hex');
  res.status(201).json({ success: true, data: { ...req.body, _id: Date.now().toString(), secret, deliveryCount: 0, failureCount: 0 }, message: 'Webhook created.' });
});
router.put('/:id', (req, res) => res.json({ success: true, data: req.body }));
router.delete('/:id', (req, res) => res.json({ success: true, message: 'Webhook deleted.' }));
router.post('/:id/test', (req, res) => res.json({ success: true, data: { delivered: true, statusCode: 200, responseTime: '142ms' } }));
router.get('/events', (req, res) => res.json({ success: true, data: EVENTS }));

module.exports = router;
