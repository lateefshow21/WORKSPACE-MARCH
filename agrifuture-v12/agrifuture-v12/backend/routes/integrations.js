'use strict';
const router = require('express').Router();

const mockIntegrations = [
  { _id: 'i1', name: 'DJI FlightHub', type: 'drone', provider: 'DJI', status: 'connected', lastSync: new Date(Date.now()-60000*5), syncCount: 142, dataPoints: 28400 },
  { _id: 'i2', name: 'Planet Labs Satellite', type: 'satellite', provider: 'Planet', status: 'connected', lastSync: new Date(Date.now()-3600000), syncCount: 28, dataPoints: 840 },
  { _id: 'i3', name: 'OpenWeather Pro', type: 'weather_api', provider: 'OpenWeatherMap', status: 'connected', lastSync: new Date(Date.now()-60000*15), syncCount: 2880, dataPoints: 86400 },
  { _id: 'i4', name: 'Ethereum Blockchain', type: 'blockchain', provider: 'Infura', status: 'connected', lastSync: new Date(Date.now()-3600000*2), syncCount: 24, dataPoints: 24 },
  { _id: 'i5', name: 'Telegram Farm Bot', type: 'telegram', provider: 'Telegram', status: 'connected', lastSync: new Date(Date.now()-60000*2), syncCount: 180, dataPoints: 180 },
  { _id: 'i6', name: 'NIRSAL Credit API', type: 'accounting', provider: 'NIRSAL', status: 'disconnected', lastSync: null, syncCount: 0, dataPoints: 0 },
  { _id: 'i7', name: 'Carbon Registry (NBS)', type: 'market_data', provider: 'NBS Nigeria', status: 'pending', lastSync: null, syncCount: 0, dataPoints: 0 },
];

router.get('/', (req, res) => res.json({ success: true, data: mockIntegrations, total: mockIntegrations.length }));
router.post('/', (req, res) => res.status(201).json({ success: true, data: { ...req.body, _id: Date.now().toString(), status: 'pending' }, message: 'Integration added.' }));
router.put('/:id', (req, res) => res.json({ success: true, data: { ...mockIntegrations.find(i=>i._id===req.params.id), ...req.body } }));
router.delete('/:id', (req, res) => res.json({ success: true, message: 'Integration removed.' }));
router.post('/:id/connect', (req, res) => res.json({ success: true, data: { status: 'connected', message: 'Integration connected successfully.' } }));
router.post('/:id/disconnect', (req, res) => res.json({ success: true, data: { status: 'disconnected' } }));
router.post('/:id/sync', (req, res) => res.json({ success: true, data: { synced: true, dataPoints: Math.floor(Math.random()*1000), lastSync: new Date() } }));
router.get('/:id/logs', (req, res) => res.json({ success: true, data: [{ action: 'sync', status: 'success', message: 'Data sync completed', timestamp: new Date() }] }));

module.exports = router;
