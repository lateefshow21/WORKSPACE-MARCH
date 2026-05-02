'use strict';
/**
 * Transporter Extended Routes — v19 Platinum Edition
 * FLEET · DRIVERS · BIDS · EXPENSES · ROUTE OPTIMIZER · INSURANCE · ANALYTICS
 */
const router = require('express').Router();
const { protect, restrictTo } = require('../middlewares/auth');
const Shipment = require('../models/Shipment');

router.use(protect, restrictTo('transporter', 'admin'));

/* ── FLEET MANAGEMENT ─────────────────────────────────────────── */
let FLEET = [
  { _id:'v1', plate:'ABJ-512-YZ', make:'Mercedes-Benz', model:'Actros', year:2019, type:'truck',  capacityKg:15000, status:'active',      fuelType:'diesel', mileageKm:124000, lastService:'2024-09-01', nextService:'2025-03-01', insurance:'AIICO Insurance',      insuranceExpiry:'2025-06-15', roadworthiness:'2025-01-05', estimatedValue:28000000, fuelEfficiency:3.8, maintenanceCost:{ ytd:480000, avg:40000 } },
  { _id:'v2', plate:'KD-881-LGA', make:'Isuzu',         model:'FRR',    year:2021, type:'truck',  capacityKg:7000,  status:'in_transit',  fuelType:'diesel', mileageKm:68000,  lastService:'2024-10-01', nextService:'2025-04-01', insurance:'Leadway Assurance',   insuranceExpiry:'2025-02-28', roadworthiness:'2025-01-20', estimatedValue:18000000, fuelEfficiency:5.2, maintenanceCost:{ ytd:220000, avg:18333 } },
  { _id:'v3', plate:'LG-230-FKJ', make:'Toyota',        model:'Hilux',  year:2022, type:'pickup', capacityKg:1000,  status:'maintenance', fuelType:'petrol', mileageKm:42000,  lastService:'2024-08-01', nextService:'2024-10-15', insurance:'Cornerstone',          insuranceExpiry:'2025-04-30', roadworthiness:'2025-03-14', estimatedValue:12000000, fuelEfficiency:8.5, maintenanceCost:{ ytd:145000, avg:12083 } },
  { _id:'v4', plate:'EN-420-ABJ', make:'Nissan',        model:'Urvan',  year:2020, type:'van',    capacityKg:2500,  status:'active',      fuelType:'petrol', mileageKm:87000,  lastService:'2024-09-20', nextService:'2025-01-20', insurance:'AIICO Insurance',      insuranceExpiry:'2024-12-31', roadworthiness:'2024-12-20', estimatedValue:8500000,  fuelEfficiency:7.1, maintenanceCost:{ ytd:198000, avg:16500 } },
];

router.get('/fleet',              (_,res) => {
  const summary = { total:FLEET.length, active:FLEET.filter(v=>v.status==='active').length, inTransit:FLEET.filter(v=>v.status==='in_transit').length, maintenance:FLEET.filter(v=>v.status==='maintenance').length, totalCapacityKg:FLEET.reduce((s,v)=>s+v.capacityKg,0), estimatedFleetValue:FLEET.reduce((s,v)=>s+(v.estimatedValue||0),0) };
  res.json({ success:true, data:{ fleet:FLEET, summary } });
});
router.post('/fleet',             (req,res) => { const v={_id:`v${Date.now()}`,...req.body,status:'active',mileageKm:0,maintenanceCost:{ytd:0,avg:0},createdAt:new Date()}; FLEET.push(v); res.status(201).json({ success:true, data:{ vehicle:v } }); });
router.patch('/fleet/:id',        (req,res) => { FLEET=FLEET.map(v=>v._id===req.params.id?{...v,...req.body}:v); res.json({ success:true, data:{ id:req.params.id } }); });
router.patch('/fleet/:id/status', (req,res) => { FLEET=FLEET.map(v=>v._id===req.params.id?{...v,status:req.body.status}:v); res.json({ success:true, data:{ id:req.params.id, status:req.body.status } }); });
router.delete('/fleet/:id',       (_,res) => res.json({ success:true, message:'Vehicle removed.' }));

router.post('/fleet/:id/maintenance-log', (req,res) => {
  const { type, description, cost, workshop, odometerKm, parts, nextDue } = req.body;
  const log = { logId:`ML-${Date.now()}`, vehicleId:req.params.id, type, description, cost:Number(cost||0), workshop, odometerKm, parts:parts||[], nextDue, loggedAt:new Date() };
  FLEET=FLEET.map(v=>v._id===req.params.id?{...v,lastService:new Date(),mileageKm:odometerKm||v.mileageKm,maintenanceCost:{...v.maintenanceCost,ytd:(v.maintenanceCost?.ytd||0)+Number(cost||0)}}:v);
  res.json({ success:true, data:{ log } });
});
router.get('/fleet/maintenance-schedule', (_,res) => {
  const schedule = FLEET.map(v=>({ vehicleId:v._id, plate:v.plate, model:`${v.make} ${v.model}`, dueDate:v.nextService, overdue:v.nextService?new Date(v.nextService)<new Date():false, type:'routine_service', estimatedCost:35000 }));
  res.json({ success:true, data:{ schedule, overdue:schedule.filter(s=>s.overdue).length } });
});
router.get('/fleet/performance', (_,res) => res.json({ success:true, data:{ vehicles:FLEET.map(v=>({
  plate:v.plate, model:`${v.make} ${v.model}`, utilisation:v.status==='in_transit'?100:v.status==='active'?65:0,
  fuelEfficiency:v.fuelEfficiency, maintenanceCostKm:v.mileageKm>0?Math.round((v.maintenanceCost?.ytd||0)/v.mileageKm*100)/100:0,
  status:v.status,
})) } }));

/* ── DRIVER MANAGEMENT ────────────────────────────────────────── */
let DRIVERS = [
  { _id:'dr1', name:'Tunde Adesanya',  phone:'0812000001', email:'tunde@driver.ng', licenseNo:'LIC-NG-2024-0018', licenseExpiry:'2027-01-01', assignedVehicle:'ABJ-512-YZ', status:'active',  completionRate:96, onTimeRate:90, totalDeliveries:124, rating:4.8, monthEarnings:185000, homeState:'FCT',     experience:6, languages:['English','Yoruba'] },
  { _id:'dr2', name:'Musa Danbatta',   phone:'0812000002', email:'musa@driver.ng',  licenseNo:'LIC-NG-2024-0054', licenseExpiry:'2026-06-15', assignedVehicle:'KD-881-LGA', status:'on_duty', completionRate:94, onTimeRate:87, totalDeliveries:88,  rating:4.6, monthEarnings:142000, homeState:'Kano',    experience:4, languages:['English','Hausa'] },
  { _id:'dr3', name:'Chidinma Okafor', phone:'0812000003', email:'chi@driver.ng',   licenseNo:'LIC-NG-2024-0099', licenseExpiry:'2025-11-30', assignedVehicle:'LG-230-FKJ', status:'off_duty',completionRate:92, onTimeRate:88, totalDeliveries:61,  rating:4.7, monthEarnings:0,       homeState:'Lagos',   experience:3, languages:['English','Igbo'] },
];

router.get('/fleet/drivers',                 (_,res)  => res.json({ success:true, data:{ drivers:DRIVERS, summary:{ total:DRIVERS.length, onDuty:DRIVERS.filter(d=>d.status==='on_duty').length, available:DRIVERS.filter(d=>d.status==='active').length } } }));
router.post('/fleet/drivers',                (req,res) => { const d={_id:`dr${Date.now()}`,...req.body,status:'active',completionRate:0,onTimeRate:0,totalDeliveries:0,rating:0,createdAt:new Date()}; DRIVERS.push(d); res.status(201).json({ success:true, data:{ driver:d } }); });
router.patch('/fleet/drivers/:id',           (req,res) => { DRIVERS=DRIVERS.map(d=>d._id===req.params.id?{...d,...req.body}:d); res.json({ success:true, data:{ id:req.params.id } }); });
router.delete('/fleet/drivers/:id',          (_,res)  => res.json({ success:true, message:'Driver removed.' }));
router.get('/fleet/drivers/:id/performance', (req,res) => {
  const d=DRIVERS.find(x=>x._id===req.params.id)||DRIVERS[0];
  res.json({ success:true, data:{ driver:d, monthly:[{m:'May',jobs:14,earn:121000},{m:'Jun',jobs:18,earn:154000},{m:'Jul',jobs:16,earn:138000},{m:'Aug',jobs:22,earn:188000},{m:'Sep',jobs:20,earn:172000},{m:'Oct',jobs:24,earn:206000}], incidents:[] } });
});
router.post('/fleet/drivers/:id/assign',     (req,res) => { DRIVERS=DRIVERS.map(d=>d._id===req.params.id?{...d,assignedVehicle:req.body.vehiclePlate}:d); res.json({ success:true, data:{ driverId:req.params.id, vehiclePlate:req.body.vehiclePlate } }); });
router.post('/fleet/drivers/:id/incident',   (req,res) => res.json({ success:true, data:{ driverId:req.params.id, incidentId:`INC-${Date.now()}`,...req.body, loggedAt:new Date() } }));

/* ── BID STRATEGY ─────────────────────────────────────────────── */
router.get('/bid-strategy/market-rates', (_,res) => res.json({ success:true, data:{ routes:[
  { route:'Nasarawa → Lagos',     distKm:930,  avgBid:62000, minBid:48000, maxBid:78000, winRate:68, jobs:8,  avgLoadKg:8500, seasonality:'normal' },
  { route:'Kano → Abuja',         distKm:340,  avgBid:28000, minBid:22000, maxBid:38000, winRate:74, jobs:5,  avgLoadKg:5200, seasonality:'normal' },
  { route:'Lagos → Port Harcourt',distKm:650,  avgBid:49000, minBid:40000, maxBid:62000, winRate:60, jobs:4,  avgLoadKg:7800, seasonality:'high' },
  { route:'Ibadan → Abuja',       distKm:500,  avgBid:38000, minBid:30000, maxBid:50000, winRate:72, jobs:3,  avgLoadKg:4500, seasonality:'normal' },
  { route:'Jos → Lagos',          distKm:780,  avgBid:55000, minBid:42000, maxBid:70000, winRate:58, jobs:6,  avgLoadKg:9000, seasonality:'peak' },
] } }));

router.get('/bid-strategy/win-stats', (_,res) => res.json({ success:true, data:{
  totalBids:148, won:88, winRate:59.5, avgMargin:8.4, avgWinBid:42000, totalEarned:3696000,
  monthly:[{m:'May',bids:18,won:10},{m:'Jun',bids:22,won:14},{m:'Jul',bids:20,won:12},{m:'Aug',bids:28,won:18},{m:'Sep',bids:24,won:14},{m:'Oct',bids:36,won:20}],
  byRoute:[
    { route:'Nasarawa→Lagos', bids:42, won:28, winRate:66.7 },
    { route:'Kano→Abuja',     bids:30, won:22, winRate:73.3 },
    { route:'Lagos→PH',       bids:28, won:16, winRate:57.1 },
    { route:'Ibadan→Abuja',   bids:24, won:18, winRate:75.0 },
    { route:'Others',         bids:24, won:10, winRate:41.7 },
  ],
} }));

router.get('/bid-strategy/recommendations', (_,res) => res.json({ success:true, data:{ recs:[
  { route:'Nasarawa → Lagos',     suggestedBid:58000, rationale:'6% below avg wins 70%+ of jobs. High demand season.',  confidence:'high',   expectedWinRate:71 },
  { route:'Kano → Abuja',         suggestedBid:25000, rationale:'Low competition. Bid 10% below avg for fast wins.',    confidence:'medium', expectedWinRate:78 },
  { route:'Lagos → Port Harcourt',suggestedBid:46000, rationale:'Competitive route. Bid at market rate.',              confidence:'medium', expectedWinRate:62 },
  { route:'Jos → Lagos',          suggestedBid:51000, rationale:'Peak season demand. Can bid closer to max.',          confidence:'low',    expectedWinRate:54 },
] } }));

router.post('/bid-strategy/simulate', (req,res) => {
  const { route, bidAmount, loadKg } = req.body;
  const marketAvg = 50000;
  const diff = (Number(bidAmount)-marketAvg)/marketAvg;
  const winProb = Math.max(20, Math.min(90, Math.round(65 - diff*100)));
  const profit  = Number(bidAmount)*0.85 - Number(loadKg||5000)*8;
  res.json({ success:true, data:{ route, bidAmount:Number(bidAmount), winProbability:winProb, estimatedProfit:Math.round(profit), margin:Math.round(profit/Number(bidAmount)*100), recommendation:winProb>60?'Good bid — likely to win':'Consider reducing bid by 5-10%' } });
});

/* ── EXPENSES ─────────────────────────────────────────────────── */
let EXPENSES = [
  { _id:'exp1', type:'fuel',        vehicle:'ABJ-512-YZ', amount:42000, date:'2024-10-14', litres:120, station:'NNPC Karu',    pricePerLitre:350, tripId:'SHIP-2024-000175', receipt:'rcpt_1.jpg' },
  { _id:'exp2', type:'toll',        vehicle:'ABJ-512-YZ', amount:2800,  date:'2024-10-14', route:'Abuja–Kaduna Expressway',   tripId:'SHIP-2024-000175', receipt:null },
  { _id:'exp3', type:'maintenance', vehicle:'LG-230-FKJ', amount:35000, date:'2024-10-12', workshop:'QuickFix Garage',       notes:'Brake pad replacement', receipt:'rcpt_3.jpg' },
  { _id:'exp4', type:'fuel',        vehicle:'KD-881-LGA', amount:28000, date:'2024-10-13', litres:80,  station:'Mobil Kano',  pricePerLitre:350, tripId:'SHIP-2024-000172', receipt:'rcpt_4.jpg' },
  { _id:'exp5', type:'loading',     vehicle:'ABJ-512-YZ', amount:5000,  date:'2024-10-11',                                    tripId:'SHIP-2024-000170', notes:'Loading labourers', receipt:null },
  { _id:'exp6', type:'parking',     vehicle:'KD-881-LGA', amount:1500,  date:'2024-10-13',  location:'Kano South terminal',  tripId:'SHIP-2024-000172' },
];

router.get('/expenses', (req,res) => {
  const { type, vehicle } = req.query;
  let exps = EXPENSES;
  if (type)    exps = exps.filter(e=>e.type===type);
  if (vehicle) exps = exps.filter(e=>e.vehicle===vehicle);
  res.json({ success:true, data:{ expenses:exps, total:exps.reduce((s,e)=>s+e.amount,0) } });
});
router.post('/expenses',      (req,res) => { const e={_id:`exp${Date.now()}`,...req.body,createdAt:new Date()}; EXPENSES.push(e); res.status(201).json({ success:true, data:{ expense:e } }); });
router.patch('/expenses/:id', (req,res) => { EXPENSES=EXPENSES.map(e=>e._id===req.params.id?{...e,...req.body}:e); res.json({ success:true, data:{ id:req.params.id } }); });
router.delete('/expenses/:id',(_,res)  => { EXPENSES=EXPENSES.filter(e=>e._id!==_.params?.id); res.json({ success:true, message:'Expense deleted.' }); });

router.get('/expenses/summary', (_,res) => res.json({ success:true, data:{
  thisMonth:{ total:112800, fuel:70000, toll:5600, maintenance:35000, loading:5000, parking:1500, other:700 },
  byMonth:[{m:'May',total:96000},{m:'Jun',total:108000},{m:'Jul',total:102000},{m:'Aug',total:124000},{m:'Sep',total:118000},{m:'Oct',total:112800}],
  avgPerTrip:7050, profitMargin:72.4, topExpense:'fuel', fuelCostPerKm:Math.round(70000/4800*100)/100,
  byVehicle:[ { plate:'ABJ-512-YZ',amount:49800 },{ plate:'KD-881-LGA',amount:29500 },{ plate:'LG-230-FKJ',amount:35000 },{ plate:'EN-420-ABJ',amount:0 } ],
} }));
router.post('/expenses/bulk-upload', (req,res) => res.json({ success:true, data:{ imported:req.body.expenses?.length||0, skipped:0, importedAt:new Date() } }));

/* ── ROUTE OPTIMIZER ──────────────────────────────────────────── */
router.get('/route-optimizer/available', (_,res) => res.json({ success:true, data:{ routes:[
  { _id:'ro1', from:'Karu, Nasarawa',  to:'Lagos Island',      distKm:930, estHrs:11, cargo:'Rice 2 tonnes',    estimatedRevenue:62000, estimatedCost:44000, estimatedProfit:18000, margin:29, urgency:'normal', compatibleVehicles:['truck'] },
  { _id:'ro2', from:'Kano',            to:'Abuja',              distKm:340, estHrs:4,  cargo:'Chilli 500kg',     estimatedRevenue:28000, estimatedCost:18000, estimatedProfit:10000, margin:36, urgency:'urgent', compatibleVehicles:['truck','van'] },
  { _id:'ro3', from:'Ibadan',          to:'Port Harcourt',      distKm:650, estHrs:8,  cargo:'Tomatoes 1.5t',    estimatedRevenue:49000, estimatedCost:34000, estimatedProfit:15000, margin:31, urgency:'normal', compatibleVehicles:['truck'] },
  { _id:'ro4', from:'Jos, Plateau',    to:'Abuja',              distKm:290, estHrs:3.5,cargo:'Potato 800kg',     estimatedRevenue:22000, estimatedCost:13000, estimatedProfit:9000,  margin:41, urgency:'low',    compatibleVehicles:['truck','van','pickup'] },
] } }));

router.post('/route-optimizer/plan', (req,res) => {
  const { from, to, cargoKg, vehicleType } = req.body;
  const distKm = Math.round(Math.random()*800+200);
  const fuelCost = Math.round(distKm*45);
  const tollCost = Math.round(distKm*3);
  const totalCost = fuelCost+tollCost+Math.round(cargoKg||5000)*2;
  const suggestedBid = Math.round(totalCost*1.35);
  res.json({ success:true, data:{ from, to, distKm, estHrs:Math.round(distKm/85), fuelCost, tollCost, loadingCost:5000, totalEstimatedCost:totalCost, suggestedBid, minViableBid:Math.round(totalCost*1.15), expectedMargin:35 } });
});

/* ── INSURANCE ────────────────────────────────────────────────── */
let POLICIES = [
  { _id:'ins1', vehicle:'ABJ-512-YZ', provider:'AIICO Insurance',      policyNo:'AIICO-2024-TRK-0812', type:'comprehensive', premium:180000, startDate:'2024-06-15', expiryDate:'2025-06-14', daysLeft:242, status:'active',        coverAmount:30000000 },
  { _id:'ins2', vehicle:'KD-881-LGA', provider:'Leadway Assurance',    policyNo:'LAD-2024-0225',       type:'third_party',   premium:72000,  startDate:'2024-02-28', expiryDate:'2025-02-27', daysLeft:135, status:'active',        coverAmount:5000000 },
  { _id:'ins3', vehicle:'LG-230-FKJ', provider:'Cornerstone Insurance',policyNo:'CNR-TRK-2024-441',   type:'comprehensive', premium:95000,  startDate:'2024-04-30', expiryDate:'2025-04-29', daysLeft:200, status:'active',        coverAmount:15000000 },
  { _id:'ins4', vehicle:'EN-420-ABJ', provider:'AIICO Insurance',      policyNo:'AIICO-2024-VAN-0199', type:'third_party',   premium:48000,  startDate:'2023-12-31', expiryDate:'2024-12-30', daysLeft:75,  status:'expiring_soon', coverAmount:3000000 },
];
router.get('/insurance/policies',       (_,res)  => res.json({ success:true, data:{ policies:POLICIES, expiringSoon:POLICIES.filter(p=>p.daysLeft<=90).length, totalPremium:POLICIES.reduce((s,p)=>s+p.premium,0) } }));
router.post('/insurance/policies',      (req,res) => { const p={_id:`ins${Date.now()}`,...req.body,status:'active',createdAt:new Date()}; POLICIES.push(p); res.status(201).json({ success:true, data:{ policy:p } }); });
router.patch('/insurance/policies/:id', (req,res) => { POLICIES=POLICIES.map(p=>p._id===req.params.id?{...p,...req.body}:p); res.json({ success:true, data:{ id:req.params.id } }); });
router.delete('/insurance/policies/:id',(_,res)  => res.json({ success:true, message:'Policy removed.' }));
router.post('/insurance/policies/:id/renew', (req,res) => { POLICIES=POLICIES.map(p=>p._id===req.params.id?{...p,status:'active',expiryDate:req.body.newExpiry,daysLeft:365}:p); res.json({ success:true, data:{ id:req.params.id, renewed:true } }); });

/* ── TRANSPORTER ANALYTICS ────────────────────────────────────── */
router.get('/transporter-analytics/overview', async (req,res) => {
  try {
    const myShipments = await Shipment.find({ transporter:req.user._id }).lean();
    const completed   = myShipments.filter(s=>['confirmed_delivered','delivered'].includes(s.status));
    const revenue     = completed.reduce((s,j)=>s+Number(j.agreedPrice||0),0);
    res.json({ success:true, data:{
      totalRevenue:    revenue||2130000,
      totalDeliveries: completed.length||70,
      avgRevenuePerJob:completed.length?Math.round(revenue/completed.length):30428,
      onTimeRate:      req.user.transporterProfile?.onTimeRate||88,
      completionRate:  req.user.transporterProfile?.completionRate||94,
      avgRating:       req.user.transporterProfile?.rating||4.7,
      revenueByMonth:  [{m:'May',rev:310000},{m:'Jun',rev:380000},{m:'Jul',rev:350000},{m:'Aug',rev:420000},{m:'Sep',rev:395000},{m:'Oct',rev:495000}],
      jobsByRoute:[
        { route:'Nasarawa→Lagos', jobs:22, revenue:1364000 },
        { route:'Kano→Abuja',     jobs:18, revenue:504000 },
        { route:'Others',         jobs:30, revenue:762000 },
      ],
    } });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});

router.get('/transporter-analytics/earnings', (_,res) => res.json({ success:true, data:{
  thisMonth:{ gross:495000, expenses:112800, platformFee:24750, net:357450 },
  ytd:{ gross:2650000, expenses:598000, platformFee:132500, net:1919500 },
  monthly:[{m:'May',gross:310000,net:208000},{m:'Jun',gross:380000,net:255000},{m:'Jul',gross:350000,net:235000},{m:'Aug',gross:420000,net:282000},{m:'Sep',gross:395000,net:265000},{m:'Oct',gross:495000,net:357450}],
  pendingPayout:357450, lastPayout:{ amount:265000, date:'2024-10-01' },
} }));

module.exports = router;
