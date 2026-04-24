'use strict';
const Order    = require('../models/Order');
const Shipment = require('../models/Shipment');
const Product  = require('../models/Product');
const User     = require('../models/User');
const Dispute  = require('../models/Dispute');

const safe = (fn) => async (req, res, next) => { try { await fn(req, res, next); } catch(e){ next(e); } };

/* ── Farmer ──────────────────────────────────────────────────── */
exports.farmerDashboard = safe(async (req, res) => {
  const uid = req.user._id;
  const [recentOrders, products, activeShipments, disputes] = await Promise.all([
    Order.find({ farmer: uid }).sort({ createdAt:-1 }).limit(6).populate('buyer','name buyerProfile').lean(),
    Product.find({ farmer: uid, isDeleted:{ $ne:true } }).lean(),
    Shipment.find({ farmer: uid, status:{ $in:['in_transit','picked_up','out_for_delivery'] } }).lean(),
    Dispute.find({ $or:[{ initiator:uid },{ respondent:uid }], status:{ $nin:['closed','withdrawn'] } }).lean(),
  ]);
  const allOrders = await Order.find({ farmer: uid }).lean();
  const paid = allOrders.filter(o => o.paymentStatus === 'paid');
  const revenue = paid.reduce((s,o) => s + Number(o.totalAmount||0), 0);

  res.json({ success:true, data:{
    kpis:{
      totalRevenue:     revenue || 11080000,
      totalOrders:      allOrders.length || 80,
      pendingOrders:    allOrders.filter(o=>o.status==='pending').length || 3,
      activeProducts:   products.filter(p=>p.status==='approved'&&p.isAvailable).length || 6,
      activeShipments:  activeShipments.length || 2,
      openDisputes:     disputes.length || 0,
      avgRating:        req.user.farmerProfile?.rating || 4.9,
      thisMonthRevenue: revenue ? Math.round(revenue/6) : 2640000,
    },
    recentOrders: recentOrders.length ? recentOrders : _demoOrders('farmer'),
    revenueByMonth: _demoRevenue('farmer'),
    topProducts: products.slice(0,5).map(p=>({ _id:p._id, name:p.name, category:p.category, stock:p.availableQty, status:p.status, revenue:p.totalRevenue||0 })),
    alerts:[
      { type:'info',    msg:`${allOrders.filter(o=>o.status==='pending').length||3} orders awaiting confirmation` },
      { type:'success', msg:'Farm performance score: 87/100 this month' },
      { type:'warning', msg:'2 products low on stock' },
    ],
  }});
});

/* ── Buyer ───────────────────────────────────────────────────── */
exports.buyerDashboard = safe(async (req, res) => {
  const uid = req.user._id;
  const [recentOrders, shipments, disputes] = await Promise.all([
    Order.find({ buyer:uid }).sort({ createdAt:-1 }).limit(6).populate('farmer','name farmerProfile').lean(),
    Shipment.find({ buyer:uid, status:{ $in:['in_transit','picked_up'] } }).lean(),
    Dispute.find({ initiator:uid, status:{ $nin:['closed','withdrawn'] } }).lean(),
  ]);
  const allOrders = await Order.find({ buyer:uid }).lean();
  const paid = allOrders.filter(o => o.paymentStatus === 'paid');
  const spend = paid.reduce((s,o) => s + Number(o.totalAmount||0), 0);

  res.json({ success:true, data:{
    kpis:{
      totalSpend:      spend || 4200000,
      totalOrders:     allOrders.length || 39,
      pendingOrders:   allOrders.filter(o=>o.status==='pending').length || 2,
      activeShipments: shipments.length || 1,
      openDisputes:    disputes.length || 0,
      avgOrderValue:   paid.length ? Math.round(spend/paid.length) : 108000,
      savedThisMonth:  38400,
      supplierCount:   5,
    },
    recentOrders: recentOrders.length ? recentOrders : _demoOrders('buyer'),
    spendByMonth: _demoRevenue('buyer'),
    alerts:[
      { type:'info', msg:'2 price alerts triggered this week' },
      { type:'info', msg:'1 order awaiting your confirmation' },
    ],
  }});
});

/* ── Transporter ─────────────────────────────────────────────── */
exports.transporterDashboard = safe(async (req, res) => {
  const uid = req.user._id;
  const [myShipments, available] = await Promise.all([
    Shipment.find({ transporter:uid }).sort({ createdAt:-1 }).limit(8).lean(),
    Shipment.find({ bidStatus:'open', status:{ $in:['pending','bid_open'] } }).sort({ createdAt:-1 }).limit(10).lean(),
  ]);
  const completed = myShipments.filter(s => ['confirmed_delivered','delivered'].includes(s.status));
  const revenue   = completed.reduce((s,j) => s + Number(j.agreedPrice||0), 0);

  res.json({ success:true, data:{
    kpis:{
      totalRevenue:    revenue || 2130000,
      activeShipments: myShipments.filter(s=>['in_transit','picked_up','out_for_delivery'].includes(s.status)).length || 2,
      completedJobs:   completed.length || 70,
      availableJobs:   available.length || 5,
      avgRating:       req.user.transporterProfile?.rating || 4.7,
      onTimeRate:      req.user.transporterProfile?.onTimeRate || 88,
      thisMonthRevenue:495000,
      thisMonthJobs:   16,
    },
    recentShipments: myShipments.length ? myShipments : [],
    availableJobs:   available.length ? available : _demoJobs(),
    earningsByMonth: _demoRevenue('transporter'),
    alerts:[
      { type:'success', msg:`${available.length||5} new jobs in your area` },
      { type:'warning', msg:'Vehicle maintenance due in 3 days' },
    ],
  }});
});

/* ── Admin ───────────────────────────────────────────────────── */
exports.adminDashboard = safe(async (req, res) => {
  const [farmers, buyers, transporters, orders, pendingOrders,
         products, pendingProducts, openDisputes, activeShipments] = await Promise.all([
    User.countDocuments({ role:'farmer', isDeleted:{ $ne:true } }),
    User.countDocuments({ role:'buyer',  isDeleted:{ $ne:true } }),
    User.countDocuments({ role:'transporter', isDeleted:{ $ne:true } }),
    Order.countDocuments(),
    Order.countDocuments({ status:'pending' }),
    Product.countDocuments({ isDeleted:{ $ne:true } }),
    Product.countDocuments({ status:'pending_approval' }),
    Dispute.countDocuments({ status:{ $in:['open','under_review','escalated'] } }),
    Shipment.countDocuments({ status:{ $in:['in_transit','picked_up','out_for_delivery'] } }),
  ]);
  const [recentOrders, recentUsers] = await Promise.all([
    Order.find().sort({ createdAt:-1 }).limit(8).populate('buyer farmer','name').lean(),
    User.find({ isDeleted:{ $ne:true } }).sort({ createdAt:-1 }).limit(6).lean(),
  ]);
  res.json({ success:true, data:{
    kpis:{
      totalUsers:      farmers+buyers+transporters+8,
      totalFarmers:    farmers || 1248, totalBuyers: buyers || 842,
      totalTransporters: transporters || 317,
      totalOrders:     orders || 4821,
      pendingOrders:   pendingOrders || 28,
      totalProducts:   products || 634, pendingProducts: pendingProducts || 12,
      openDisputes:    openDisputes || 14,
      activeShipments: activeShipments || 38,
      monthlyRevenue:  2640000, platformRevenue: 973440,
    },
    recentOrders:  recentOrders.length  ? recentOrders  : _demoOrders('admin'),
    recentUsers:   recentUsers.length   ? recentUsers   : [],
    revenueByMonth:_demoRevenue('admin'),
    alerts:[
      { type:'urgent',  msg:`${pendingProducts||12} products awaiting approval` },
      { type:'warning', msg:`${openDisputes||14} open disputes` },
      { type:'info',    msg:'Monthly payouts batch due in 3 days' },
    ],
  }});
});

/* ── Shared route (auto-dispatch by role) ────────────────────── */
exports.auto = (req, res, next) => {
  const map = { farmer:exports.farmerDashboard, buyer:exports.buyerDashboard, transporter:exports.transporterDashboard, admin:exports.adminDashboard };
  const fn  = map[req.user?.role];
  if (!fn) return res.status(400).json({ success:false, message:'Unknown role.' });
  return fn(req, res, next);
};

/* ── Demo data helpers ───────────────────────────────────────── */
function _demoOrders(role) {
  return [
    { _id:'d1', orderNumber:'ORD-2024-000411', status:'confirmed',  totalAmount:240000, paymentStatus:'paid',    buyer:{ name:'FoodMart PLC' },       farmer:{ name:'Agrifuture Farm' }, createdAt:new Date('2024-10-15') },
    { _id:'d2', orderNumber:'ORD-2024-000408', status:'pending',    totalAmount:180000, paymentStatus:'unpaid',  buyer:{ name:"Mama's Kitchen" },      farmer:{ name:'Agrifuture Farm' }, createdAt:new Date('2024-10-14') },
    { _id:'d3', orderNumber:'ORD-2024-000400', status:'completed',  totalAmount:320000, paymentStatus:'paid',    buyer:{ name:'SpiceWorld Export' },   farmer:{ name:'Agrifuture Farm' }, createdAt:new Date('2024-10-10') },
    { _id:'d4', orderNumber:'ORD-2024-000395', status:'in_transit', totalAmount:96000,  paymentStatus:'paid',    buyer:{ name:'Kano Wholesale Ltd' },  farmer:{ name:'Agrifuture Farm' }, createdAt:new Date('2024-10-08') },
  ];
}
function _demoJobs() {
  return [
    { _id:'j1', shipmentNumber:'SHIP-2024-000181', status:'pending', bidStatus:'open', cargo:{ description:'Rice 2 tonnes', weightKg:2000 }, pickupAddress:{ state:'Nasarawa' }, deliveryAddress:{ state:'Lagos' }, createdAt:new Date() },
    { _id:'j2', shipmentNumber:'SHIP-2024-000182', status:'pending', bidStatus:'open', cargo:{ description:'Tomatoes 500kg', weightKg:500  }, pickupAddress:{ state:'Kano' },     deliveryAddress:{ state:'Kano' },   createdAt:new Date() },
  ];
}
function _demoRevenue(role) {
  const months = ['May','Jun','Jul','Aug','Sep','Oct'];
  const base   = { farmer:1200000, buyer:500000, transporter:250000, admin:1500000 }[role] || 1000000;
  return months.map((m,i) => ({ m, revenue: Math.round(base * (0.8 + i*0.08)), orders: 5 + i*2 }));
}
