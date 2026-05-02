'use strict';
/**
 * Transporter Extended Routes — v18 Platinum Edition
 * FLEET · DRIVERS · BID STRATEGY · EXPENSES · ROUTE OPTIMIZER · INSURANCE
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);
router.use(restrictTo('transporter', 'admin'));

/* ── FLEET MANAGEMENT ─────────────────────────────────────────── */
const FLEET = [
  { _id:'v1', plate:'ABJ-512-YZ', make:'Mercedes-Benz', model:'Actros',  year:2019, type:'truck',     capacityKg:15000, status:'active',       fuelType:'diesel', lastService:'2024-09-01', nextService:'2025-03-01', mileageKm:124000, insurance:'AIICO Insurance', insuranceExpiry:'2025-06-15', roadworthiness:'2025-01-05' },
  { _id:'v2', plate:'KD-881-LGA', make:'Isuzu',         model:'FRR',     year:2021, type:'truck',     capacityKg:7000,  status:'in_transit',   fuelType:'diesel', lastService:'2024-10-01', nextService:'2025-04-01', mileageKm:68000,  insurance:'Leadway Assurance', insuranceExpiry:'2025-02-28', roadworthiness:'2025-01-20' },
  { _id:'v3', plate:'LG-230-FKJ', make:'Toyota',        model:'Hilux',   year:2022, type:'pickup',    capacityKg:1000,  status:'maintenance',  fuelType:'petrol', lastService:'2024-08-01', nextService:'2024-10-15', mileageKm:42000,  insurance:'Cornerstone Insurance', insuranceExpiry:'2025-04-30', roadworthiness:'2025-03-14' },
  { _id:'v4', plate:'EN-420-ABJ', make:'Nissan',        model:'Urvan',   year:2020, type:'van',       capacityKg:2500,  status:'active',       fuelType:'petrol', lastService:'2024-09-20', nextService:'2025-01-20', mileageKm:87000,  insurance:'AIICO Insurance', insuranceExpiry:'2024-12-31', roadworthiness:'2024-12-20' },
];
router.get('/fleet', (req, res) => {
  const { status } = req.query;
  const fleet = status ? FLEET.filter(v=>v.status===status) : FLEET;
  const summary = { total:FLEET.length, active:FLEET.filter(v=>v.status==='active').length, inTransit:FLEET.filter(v=>v.status==='in_transit').length, maintenance:FLEET.filter(v=>v.status==='maintenance').length };
  res.json({ success:true, data:{ fleet, summary } });
});
router.post('/fleet', (req, res) => {
  const v = { _id:`v${Date.now()}`, ...req.body, status:'active', createdAt:new Date() };
  res.status(201).json({ success:true, data:{ vehicle:v } });
});
router.patch('/fleet/:id', (req, res) => res.json({ success:true, data:{ id:req.params.id, ...req.body, updatedAt:new Date() } }));
router.patch('/fleet/:id/status', (req, res) => {
  const { status, note } = req.body;
  res.json({ success:true, data:{ id:req.params.id, status, note, updatedAt:new Date() } });
});
router.post('/fleet/:id/maintenance-log', (req, res) => {
  const { type, description, cost, workshop, date } = req.body;
  res.json({ success:true, data:{ vehicleId:req.params.id, logId:`ML-${Date.now()}`, type, description, cost, workshop, date:date||new Date() } });
});
router.get('/fleet/maintenance-schedule', (req, res) => {
  const schedule = FLEET.filter(v=>v.nextService).map(v=>({ vehicleId:v._id, plate:v.plate, model:`${v.make} ${v.model}`, dueDate:v.nextService, overdue: new Date(v.nextService) < new Date(), type:'routine_service' }));
  res.json({ success:true, data:{ schedule } });
});
router.delete('/fleet/:id', (req, res) => res.json({ success:true, message:'Vehicle removed from fleet.' }));

/* ── DRIVER MANAGEMENT ────────────────────────────────────────── */
const DRIVERS = [
  { _id:'dr1', name:'Tunde Adesanya',  phone:'0812000001', licenseNo:'LIC-NG-2024-0018', licenseExpiry:'2027-01-01', assignedVehicle:'ABJ-512-YZ', status:'active',   totalDeliveries:124, rating:4.8, completionRate:96, onTimeRate:90, monthEarnings:185000 },
  { _id:'dr2', name:'Musa Danbatta',   phone:'0812000002', licenseNo:'LIC-NG-2024-0054', licenseExpiry:'2026-06-15', assignedVehicle:'KD-881-LGA', status:'on_duty',  totalDeliveries:88,  rating:4.6, completionRate:94, onTimeRate:87, monthEarnings:142000 },
  { _id:'dr3', name:'Chidinma Okafor', phone:'0812000003', licenseNo:'LIC-NG-2024-0099', licenseExpiry:'2025-11-30', assignedVehicle:'LG-230-FKJ', status:'off_duty', totalDeliveries:61,  rating:4.7, completionRate:92, onTimeRate:88, monthEarnings:0 },
];
router.get('/fleet/drivers', (req, res) => res.json({ success:true, data:{ drivers:DRIVERS } }));
router.post('/fleet/drivers', (req, res) => { const d={ _id:`dr${Date.now()}`, ...req.body, status:'active', totalDeliveries:0, rating:0, createdAt:new Date() }; res.status(201).json({ success:true, data:{ driver:d } }); });
router.patch('/fleet/drivers/:id', (req, res) => res.json({ success:true, data:{ id:req.params.id, ...req.body, updatedAt:new Date() } }));
router.get('/fleet/drivers/:id/performance', (req, res) => {
  const d = DRIVERS.find(x=>x._id===req.params.id) || DRIVERS[0];
  res.json({ success:true, data:{ driverId:req.params.id, name:d.name, totalDeliveries:d.totalDeliveries, rating:d.rating, completionRate:d.completionRate, onTimeRate:d.onTimeRate, deliveriesByMonth:[{m:'May',d:14},{m:'Jun',d:18},{m:'Jul',d:16},{m:'Aug',d:22},{m:'Sep',d:20},{m:'Oct',d:24}] } });
});
router.post('/fleet/drivers/:id/incident', (req, res) => {
  const { type, description, date, severity } = req.body;
  res.json({ success:true, data:{ driverId:req.params.id, incidentId:`INC-${Date.now()}`, type, description, date:date||new Date(), severity } });
});
router.delete('/fleet/drivers/:id', (req, res) => res.json({ success:true, message:'Driver removed.' }));

/* ── BID STRATEGY ─────────────────────────────────────────────── */
router.get('/bid-strategy/market-rates', (req, res) => {
  res.json({ success:true, data:{ routes:[
    { route:'Nasarawa → Lagos',    distKm:930,  avgBid:62000,  minBid:48000,  maxBid:78000,  winRate:0.68, jobsAvailable:8 },
    { route:'Kano → Abuja',        distKm:340,  avgBid:28000,  minBid:22000,  maxBid:38000,  winRate:0.74, jobsAvailable:5 },
    { route:'Lagos → Port Harcourt',distKm:650, avgBid:49000,  minBid:40000,  maxBid:62000,  winRate:0.60, jobsAvailable:4 },
    { route:'Ibadan → Abuja',      distKm:500,  avgBid:38000,  minBid:30000,  maxBid:50000,  winRate:0.72, jobsAvailable:3 },
  ] } });
});

router.get('/bid-strategy/win-stats', (req, res) => {
  res.json({ success:true, data:{
    totalBids:148, won:88, winRate:59.5, avgWinMargin:8.4,
    byMonth:[
      { m:'May',bids:18,won:10 },{ m:'Jun',bids:22,won:14 },{ m:'Jul',bids:20,won:12 },
      { m:'Aug',bids:28,won:18 },{ m:'Sep',bids:24,won:14 },{ m:'Oct',bids:36,won:20 },
    ],
  } });
});

router.get('/bid-strategy/recommendations', (req, res) => {
  res.json({ success:true, data:{ recommendations:[
    { route:'Nasarawa → Lagos',    suggestedBid:58000, rationale:'Market avg ₦62k — 6% below avg wins 70%+ of jobs.', confidence:'high' },
    { route:'Kano → Abuja',        suggestedBid:25000, rationale:'Low competition route — can bid 10% below avg.', confidence:'medium' },
    { route:'Lagos → Port Harcourt',suggestedBid:46000,rationale:'Competitive route — bid at market rate for best win odds.', confidence:'medium' },
  ] } });
});

/* ── EXPENSES ─────────────────────────────────────────────────── */
const EXPENSES = [
  { _id:'exp1', type:'fuel',        vehicle:'ABJ-512-YZ', amount:42000,  date:'2024-10-14', litres:120, station:'NNPC Karu',     tripId:'SHIP-2024-000175', notes:'' },
  { _id:'exp2', type:'toll',        vehicle:'ABJ-512-YZ', amount:2800,   date:'2024-10-14', route:'Abuja-Kaduna Expressway',      tripId:'SHIP-2024-000175', notes:'' },
  { _id:'exp3', type:'maintenance', vehicle:'LG-230-FKJ', amount:35000,  date:'2024-10-12', workshop:'QuickFix Garage',           notes:'Brake pad replacement' },
  { _id:'exp4', type:'fuel',        vehicle:'KD-881-LGA', amount:28000,  date:'2024-10-13', litres:80,  station:'Mobil Kano',    tripId:'SHIP-2024-000172', notes:'' },
  { _id:'exp5', type:'loading',     vehicle:'ABJ-512-YZ', amount:5000,   date:'2024-10-11',                                      tripId:'SHIP-2024-000170', notes:'Loading labourers' },
];
router.get('/expenses', (req, res) => {
  const { type, month } = req.query;
  let exps = EXPENSES;
  if (type) exps = exps.filter(e=>e.type===type);
  res.json({ success:true, data:{ expenses:exps, total:exps.reduce((s,e)=>s+e.amount,0) } });
});
router.post('/expenses', (req, res) => { const e={ _id:`exp${Date.now()}`, ...req.body, createdAt:new Date() }; res.status(201).json({ success:true, data:{ expense:e } }); });
router.patch('/expenses/:id', (req, res) => res.json({ success:true, data:{ id:req.params.id, ...req.body, updatedAt:new Date() } }));
router.delete('/expenses/:id', (req, res) => res.json({ success:true, message:'Expense deleted.' }));
router.get('/expenses/summary', (req, res) => {
  res.json({ success:true, data:{
    thisMonth:{ total:112800, fuel:70000, toll:5600, maintenance:35000, loading:5000, other:2200 },
    byMonth:[{m:'May',total:96000},{m:'Jun',total:108000},{m:'Jul',total:102000},{m:'Aug',total:124000},{m:'Sep',total:118000},{m:'Oct',total:112800}],
    avgPerTrip:7050, topExpense:'fuel',
  } });
});

/* ── ROUTE OPTIMIZER ──────────────────────────────────────────── */
router.get('/route-optimizer/available', (req, res) => {
  res.json({ success:true, data:{ routes:[
    { _id:'ro1', from:'Karu, Nasarawa', to:'Lagos Island',      distKm:930,  estHrs:11, cargo:'Rice 2 tonnes',  estimatedRevenue:62000, estimatedCost:44000, estimatedProfit:18000, margin:29 },
    { _id:'ro2', from:'Kano',          to:'Abuja',              distKm:340,  estHrs:4,  cargo:'Chilli 500kg',   estimatedRevenue:28000, estimatedCost:18000, estimatedProfit:10000, margin:36 },
    { _id:'ro3', from:'Ibadan',        to:'Port Harcourt',      distKm:650,  estHrs:8,  cargo:'Tomatoes 1.5t',  estimatedRevenue:49000, estimatedCost:34000, estimatedProfit:15000, margin:31 },
  ] } });
});

/* ── INSURANCE & DOCUMENTS ────────────────────────────────────── */
router.get('/insurance/policies', (req, res) => {
  res.json({ success:true, data:{ policies:[
    { _id:'ins1', vehicle:'ABJ-512-YZ', provider:'AIICO Insurance',     policyNo:'AIICO-2024-TRK-0812', type:'comprehensive', premium:180000, startDate:'2024-06-15', expiryDate:'2025-06-14', daysLeft:242, status:'active' },
    { _id:'ins2', vehicle:'KD-881-LGA', provider:'Leadway Assurance',   policyNo:'LAD-2024-0225',       type:'third_party',   premium:72000,  startDate:'2024-02-28', expiryDate:'2025-02-27', daysLeft:135, status:'active' },
    { _id:'ins3', vehicle:'LG-230-FKJ', provider:'Cornerstone Insurance',policyNo:'CNR-TRK-2024-441',   type:'comprehensive', premium:95000,  startDate:'2024-04-30', expiryDate:'2025-04-29', daysLeft:200, status:'active' },
    { _id:'ins4', vehicle:'EN-420-ABJ', provider:'AIICO Insurance',     policyNo:'AIICO-2024-VAN-0199', type:'third_party',   premium:48000,  startDate:'2023-12-31', expiryDate:'2024-12-30', daysLeft:80,  status:'expiring_soon' },
  ] } });
});
router.post('/insurance/policies', (req, res) => { const p={ _id:`ins${Date.now()}`, ...req.body, status:'active', createdAt:new Date() }; res.status(201).json({ success:true, data:{ policy:p } }); });
router.patch('/insurance/policies/:id', (req, res) => res.json({ success:true, data:{ id:req.params.id, ...req.body, updatedAt:new Date() } }));

module.exports = router;
