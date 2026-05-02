'use strict';
/**
 * v16 Pinnacle — Transporter extended routes
 * FLEET MANAGEMENT, DRIVER MANAGEMENT, BID STRATEGY, FUEL & EXPENSE TRACKER
 */
const router = require('express').Router();
const { protect } = require('../middlewares/auth');
const Shipment = require('../models/Shipment');

router.use(protect);

// ─── FLEET MANAGEMENT ───────────────────────────────────────────────
const FLEET = [
  { _id:'v1', plateNumber:'ABJ-384-HG', make:'Isuzu', model:'NPR', year:2019, type:'truck', capacityKg:5000, status:'active',
    driver:{name:'Musa Ibrahim',phone:'0804411000',licenseNo:'FCT-DL-2019-004411'},
    lastService:'2024-09-15', nextService:'2025-03-15', mileageKm:184200, fuelType:'diesel',
    insurance:{expiry:'2025-06-30',provider:'AIICO',policyNo:'AI-2024-448'}, roadworthiness:{expiry:'2025-01-15',certNo:'FRSC-2024-4411'},
    activeShipment:null, totalEarnings:1840000, totalJobs:42, status:'active' },
  { _id:'v2', plateNumber:'FCT-123-KL', make:'Toyota', model:'Hiace', year:2021, type:'van', capacityKg:1200, status:'active',
    driver:{name:'Kola Adebisi',phone:'0805678000',licenseNo:'FCT-DL-2021-005678'},
    lastService:'2024-10-01', nextService:'2025-04-01', mileageKm:62400, fuelType:'petrol',
    insurance:{expiry:'2025-08-15',provider:'Leadway',policyNo:'LW-2024-5678'}, roadworthiness:{expiry:'2025-03-01',certNo:'FRSC-2024-5678'},
    activeShipment:'SHIP-002411', totalEarnings:620000, totalJobs:18 },
  { _id:'v3', plateNumber:'ABJ-512-YZ', make:'MAN', model:'TGM 18.240', year:2018, type:'heavy_truck', capacityKg:8000, status:'maintenance',
    driver:{name:'Haruna Sule',phone:'0806789000',licenseNo:'FCT-DL-2018-006789'},
    lastService:'2024-10-10', nextService:'2024-10-17', mileageKm:312800, fuelType:'diesel',
    insurance:{expiry:'2025-02-28',provider:'AIICO',policyNo:'AI-2024-6789'}, roadworthiness:{expiry:'2025-05-20',certNo:'FRSC-2024-6789'},
    activeShipment:null, totalEarnings:2890000, totalJobs:67, maintenanceNote:'Brake pad + oil change. ETA 2 days.' },
];
router.get('/fleet', (req,res) => {
  const { status } = req.query;
  const fleet = status ? FLEET.filter(v=>v.status===status) : FLEET;
  res.json({ status:'success', data:{ fleet, summary:{ total:FLEET.length, active:FLEET.filter(v=>v.status==='active').length, maintenance:FLEET.filter(v=>v.status==='maintenance').length, idle:FLEET.filter(v=>v.status==='idle').length, totalCapacityKg:FLEET.reduce((s,v)=>s+v.capacityKg,0) }}});
});
router.post('/fleet', (req,res) => {
  const v = { _id:`v${Date.now()}`, ...req.body, status:'idle', totalEarnings:0, totalJobs:0 };
  res.status(201).json({ status:'success', data:{ vehicle:v }});
});
router.patch('/fleet/:id/status', (req,res) => {
  const { status, maintenanceNote } = req.body;
  res.json({ status:'success', data:{ id:req.params.id, status, maintenanceNote, updatedAt:new Date() }});
});
router.get('/fleet/maintenance-schedule', (req,res) => {
  res.json({ status:'success', data:{ upcoming:[
    {vehicle:'ABJ-512-YZ',type:'Brake Replacement + Oil Change',due:'2024-10-17',estimatedCost:45000,priority:'urgent'},
    {vehicle:'ABJ-384-HG',type:'Full Service + Tyre Rotation',due:'2025-03-15',estimatedCost:65000,priority:'planned'},
    {vehicle:'FCT-123-KL',type:'Air Filter + Spark Plugs',due:'2025-04-01',estimatedCost:18000,priority:'planned'},
  ], totalCost:128000 }});
});

// ─── DRIVER MANAGEMENT ──────────────────────────────────────────────
const DRIVERS = [
  { _id:'d1', name:'Musa Ibrahim', phone:'0804411000', email:'musa@fleet.ng', licenseNo:'FCT-DL-2019-004411', licenseClass:'C', licenseExpiry:'2026-06-15', status:'active', assignedVehicle:'ABJ-384-HG', totalDeliveries:42, rating:4.8, onTimeRate:91, incidents:0, joinedAt:'2021-03-15', earnings:{thisMonth:180000,total:1840000} },
  { _id:'d2', name:'Kola Adebisi', phone:'0805678000', email:'kola@fleet.ng', licenseNo:'FCT-DL-2021-005678', licenseClass:'B', licenseExpiry:'2027-08-20', status:'active', assignedVehicle:'FCT-123-KL', totalDeliveries:18, rating:4.5, onTimeRate:83, incidents:1, joinedAt:'2022-01-10', earnings:{thisMonth:95000,total:620000} },
  { _id:'d3', name:'Haruna Sule', phone:'0806789000', email:'haruna@fleet.ng', licenseNo:'FCT-DL-2018-006789', licenseClass:'C', licenseExpiry:'2025-09-30', status:'off_duty', assignedVehicle:'ABJ-512-YZ', totalDeliveries:67, rating:4.7, onTimeRate:88, incidents:2, joinedAt:'2020-06-01', earnings:{thisMonth:210000,total:2890000} },
];
router.get('/fleet/drivers', (req,res) => {
  res.json({ status:'success', data:{ drivers:DRIVERS, summary:{ total:DRIVERS.length, active:DRIVERS.filter(d=>d.status==='active').length, offDuty:DRIVERS.filter(d=>d.status==='off_duty').length, avgRating:(DRIVERS.reduce((s,d)=>s+d.rating,0)/DRIVERS.length).toFixed(1) }}});
});
router.post('/fleet/drivers', (req,res) => {
  const d = { _id:`d${Date.now()}`, ...req.body, status:'active', totalDeliveries:0, rating:0, onTimeRate:0, incidents:0, joinedAt:new Date() };
  res.status(201).json({ status:'success', data:{ driver:d }});
});
router.patch('/fleet/drivers/:id', (req,res) => {
  res.json({ status:'success', data:{ id:req.params.id, ...req.body, updatedAt:new Date() }});
});
router.get('/fleet/drivers/:id/performance', (req,res) => {
  res.json({ status:'success', data:{ driverId:req.params.id, monthly:[
    {m:'May',deliveries:6,onTime:5,rating:4.7,earnings:180000},{m:'Jun',deliveries:8,onTime:7,rating:4.8,earnings:240000},
    {m:'Jul',deliveries:7,onTime:6,rating:4.6,earnings:210000},{m:'Aug',deliveries:10,onTime:9,rating:4.9,earnings:300000},
    {m:'Sep',deliveries:9,onTime:8,rating:4.8,earnings:270000},{m:'Oct',deliveries:12,onTime:11,rating:4.8,earnings:360000},
  ]}});
});

// ─── BID STRATEGY & MARKET INTEL ────────────────────────────────────
router.get('/bid-strategy/market-rates', (req,res) => {
  res.json({ status:'success', data:{ routes:[
    {from:'Nasarawa',to:'FCT',avgKm:85,avgBidNGN:52000,minBid:38000,maxBid:72000,jobsLastMonth:28,myAvgBid:65000,myWinRate:67},
    {from:'Plateau',to:'FCT',avgKm:320,avgBidNGN:88000,minBid:65000,maxBid:125000,jobsLastMonth:14,myAvgBid:94000,myWinRate:43},
    {from:'Benue',to:'Lagos',avgKm:850,avgBidNGN:182000,minBid:140000,maxBid:240000,jobsLastMonth:6,myAvgBid:195000,myWinRate:33},
    {from:'Kano',to:'Lagos',avgKm:1050,avgBidNGN:225000,minBid:180000,maxBid:280000,jobsLastMonth:4,myAvgBid:null,myWinRate:null},
    {from:'Nasarawa',to:'Kano',avgKm:420,avgBidNGN:108000,minBid:82000,maxBid:145000,jobsLastMonth:9,myAvgBid:115000,myWinRate:55},
  ], lastUpdated:new Date() }});
});
router.get('/bid-strategy/win-stats', (req,res) => {
  res.json({ status:'success', data:{
    overall:{ bids:38, won:21, winRate:55.3, avgBidAmount:82000, avgWinAmount:74000 },
    byRoute:[
      {route:'Nasarawa→FCT',bids:18,won:12,winRate:66.7},{route:'Plateau→FCT',bids:9,won:4,winRate:44.4},
      {route:'Benue→Lagos',bids:4,won:2,winRate:50},{route:'Others',bids:7,won:3,winRate:42.9},
    ],
    monthly:[
      {m:'May',bids:5,won:3},{m:'Jun',bids:7,won:4},{m:'Jul',bids:6,won:3},
      {m:'Aug',bids:8,won:5},{m:'Sep',bids:7,won:4},{m:'Oct',bids:5,won:2},
    ],
  }});
});
router.get('/bid-strategy/recommendations', (req,res) => {
  res.json({ status:'success', data:{ recommendations:[
    {type:'pricing',title:'Lower Nasarawa→FCT bids by ₦5-8K',description:'Your avg ₦65K is 25% above market ₦52K. Dropping to ₦55-58K could raise win rate from 67% → 80%+.',impact:'+₦48K/mo',priority:'high'},
    {type:'route',title:'Explore Kano→Lagos corridor',description:'High-value ₦225K avg route with only 4 active transporters. Your trucks qualify.',impact:'+₦450K potential/mo',priority:'medium'},
    {type:'timing',title:'Bid within 2hrs on Monday mornings',description:'70% of new shipments post Sunday-Monday. Early bids have 40% higher acceptance.',impact:'+15% win rate',priority:'medium'},
    {type:'fleet',title:'Add refrigerated capacity',description:'Cold-chain shipments pay 35-50% premium. Only 6% of transporters in your region offer cold chain.',impact:'+₦200K potential/mo',priority:'low'},
  ]}});
});

// ─── FUEL & EXPENSE TRACKER ─────────────────────────────────────────
const EXPENSES = [
  { _id:'e1', type:'fuel', vehicle:'ABJ-384-HG', amount:48000, litres:60, pricePerLitre:800, date:'2024-10-15', route:'Lafia→Garki FCT', shipment:'SHIP-002411', notes:'Shell, Keffi' },
  { _id:'e2', type:'toll', vehicle:'ABJ-384-HG', amount:1800, date:'2024-10-15', route:'Lafia→Garki FCT', shipment:'SHIP-002411', notes:'Nyanya toll' },
  { _id:'e3', type:'loading', vehicle:'FCT-123-KL', amount:5000, date:'2024-10-11', route:'Jos→Wuse II', shipment:'SHIP-002408', notes:'Farm gate loading' },
  { _id:'e4', type:'maintenance', vehicle:'ABJ-512-YZ', amount:45000, date:'2024-10-10', notes:'Brake pad + oil change, Karu' },
  { _id:'e5', type:'fuel', vehicle:'FCT-123-KL', amount:22400, litres:28, pricePerLitre:800, date:'2024-10-11', route:'Jos→Wuse II', shipment:'SHIP-002408' },
  { _id:'e6', type:'agent', vehicle:'ABJ-384-HG', amount:12000, date:'2024-10-13', route:'Karu→Kano', shipment:'SHIP-002400', notes:'Kaduna checkpoint agent' },
];
router.get('/expenses', (req,res) => {
  const { vehicle, type } = req.query;
  let expenses = EXPENSES;
  if (vehicle) expenses = expenses.filter(e=>e.vehicle===vehicle);
  if (type) expenses = expenses.filter(e=>e.type===type);
  const total = expenses.reduce((s,e)=>s+e.amount,0);
  const byType={};
  expenses.forEach(e=>{ byType[e.type]=(byType[e.type]||0)+e.amount; });
  res.json({ status:'success', data:{ expenses, totalAmount:total, byType }});
});
router.post('/expenses', (req,res) => {
  const expense = { _id:`e${Date.now()}`, ...req.body, loggedAt:new Date() };
  res.status(201).json({ status:'success', data:{ expense }});
});
router.get('/expenses/summary', (req,res) => {
  res.json({ status:'success', data:{
    thisMonth:{ total:134200, fuel:70400, toll:1800, loading:5000, maintenance:45000, agent:12000 },
    profitBreakdown:{ grossRevenue:495000, platformFee:39600, totalExpenses:134200, netProfit:321200, marginPct:64.9 },
    fuelEfficiency:[
      {vehicle:'ABJ-384-HG',litresPer100km:32,totalLitres:180,totalCost:144000},
      {vehicle:'FCT-123-KL',litresPer100km:15,totalLitres:84,totalCost:67200},
      {vehicle:'ABJ-512-YZ',litresPer100km:38,totalLitres:220,totalCost:176000},
    ],
    monthly:[
      {m:'May',expenses:98000,revenue:240000,profit:142000},{m:'Jun',expenses:112000,revenue:310000,profit:198000},
      {m:'Jul',expenses:95000,revenue:280000,profit:185000},{m:'Aug',expenses:145000,revenue:420000,profit:275000},
      {m:'Sep',expenses:128000,revenue:385000,profit:257000},{m:'Oct',expenses:134200,revenue:495000,profit:360800},
    ],
  }});
});

module.exports = router;
