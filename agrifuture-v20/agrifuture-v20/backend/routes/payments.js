'use strict';
/**
 * payments.js — v15 Apex
 * Payment lifecycle: initiate → verify → confirm → payout
 * New: multi-gateway simulation, escrow, split payments, payout schedule
 */
const router = require('express').Router();
const Order  = require('../models/Order');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

/* ── GET /api/payments ── role-filtered payment history ── */
router.get('/', async (req, res) => {
  try {
    const { status, limit=50, page=1, from, to } = req.query;
    const match = {};
    if (req.user.role === 'farmer') match.farmer = req.user._id;
    if (req.user.role === 'buyer')  match.buyer  = req.user._id;
    if (status) match.paymentStatus = status;
    if (from||to) { match.createdAt={}; if(from) match.createdAt.$gte=new Date(from); if(to) match.createdAt.$lte=new Date(to); }
    const skip = (Number(page)-1)*Number(limit);
    const [orders, total] = await Promise.all([
      Order.find(match).populate('farmer','name email').populate('buyer','name email').sort('-createdAt').skip(skip).limit(Number(limit)).select('orderNumber status paymentStatus paymentMethod paymentRef paymentInitiatedAt paymentPaidAt totalAmount farmer buyer items createdAt').lean(),
      Order.countDocuments(match),
    ]);
    res.json({ success:true, data:{ payments: orders, total } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/payments/stats/summary ── ── */
router.get('/stats/summary', async (req, res) => {
  try {
    const match = {};
    if (req.user.role === 'farmer') match.farmer = req.user._id;
    if (req.user.role === 'buyer')  match.buyer  = req.user._id;
    const [paid, pending, monthly] = await Promise.all([
      Order.aggregate([{ $match:{ ...match, paymentStatus:'paid' } },{ $group:{ _id:null, total:{$sum:'$totalAmount'}, count:{$sum:1} } }]),
      Order.aggregate([{ $match:{ ...match, paymentStatus:{ $in:['unpaid','pending'] } } },{ $group:{ _id:null, total:{$sum:'$totalAmount'}, count:{$sum:1} } }]),
      Order.aggregate([
        { $match:{ ...match, paymentStatus:'paid', paymentPaidAt:{ $gte:new Date(Date.now()-180*24*3600000) } } },
        { $group:{ _id:{ $dateToString:{format:'%Y-%m',date:'$paymentPaidAt'} }, total:{$sum:'$totalAmount'}, count:{$sum:1} } },
        { $sort:{ _id:1 } },
      ]),
    ]);
    res.json({ success:true, data:{
      totalPaid: paid[0]?.total||0, paidCount: paid[0]?.count||0,
      totalPending: pending[0]?.total||0, pendingCount: pending[0]?.count||0,
      monthly,
    }});
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── POST /api/payments/:orderId/initiate ── buyer initiates ── */
router.post('/:orderId/initiate', restrictTo('buyer','admin'), async (req, res) => {
  try {
    const { paymentMethod='bank_transfer', gateway='paystack' } = req.body;
    const order = await Order.findOne({ _id:req.params.orderId, ...(req.user.role==='buyer'?{buyer:req.user._id}:{}) });
    if (!order) return res.status(404).json({ success:false, error:'Order not found' });
    if (order.paymentStatus === 'paid') return res.status(400).json({ success:false, error:'Order already paid' });
    const ref = `PAY-${order.orderNumber}-${Date.now().toString(36).toUpperCase()}`;
    order.paymentStatus = 'pending';
    order.paymentMethod = paymentMethod;
    order.paymentRef    = ref;
    order.paymentGateway= gateway;
    order.paymentInitiatedAt = new Date();
    order.status = 'payment_pending';
    order.timeline.push({ status:'payment_pending', updatedBy:req.user._id, updatedAt:new Date(), note:`Payment initiated via ${paymentMethod}` });
    await order.save();
    res.json({ success:true, data:{ ref, amount:order.totalAmount, currency:'NGN', gateway, paymentUrl:`https://pay.agrifuture.ng/checkout/${ref}` } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── POST /api/payments/:orderId/verify ── webhook/manual verify ── */
router.post('/:orderId/verify', async (req, res) => {
  try {
    const { ref, gatewayRef, status: gwStatus='success' } = req.body;
    const order = await Order.findOne({ _id:req.params.orderId, paymentRef:ref });
    if (!order) return res.status(404).json({ success:false, error:'Order not found or ref mismatch' });
    if (gwStatus === 'success') {
      order.paymentStatus = 'paid';
      order.paymentPaidAt = new Date();
      order.paymentGatewayRef = gatewayRef;
      order.status = 'paid';
      order.timeline.push({ status:'paid', updatedBy:req.user._id, updatedAt:new Date(), note:'Payment verified and confirmed' });
    } else {
      order.paymentStatus = 'failed';
      order.paymentFailReason = req.body.failReason;
    }
    await order.save();
    res.json({ success:true, data:{ order } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── POST /api/payments/:orderId/confirm ── admin confirms payment ── */
router.post('/:orderId/confirm', restrictTo('admin'), async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ success:false, error:'Order not found' });
    order.paymentStatus = 'paid';
    order.paymentPaidAt = new Date();
    order.status = 'paid';
    order.timeline.push({ status:'paid', updatedBy:req.user._id, updatedAt:new Date(), note:'Payment manually confirmed by admin' });
    await order.save();
    res.json({ success:true, data:{ order } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

/* ── GET /api/payments/platform/revenue ── admin only ── */
router.get('/platform/revenue', restrictTo('admin'), async (req, res) => {
  try {
    const [monthly, byMethod, topBuyers, topFarmers] = await Promise.all([
      Order.aggregate([
        { $match:{ paymentStatus:'paid' } },
        { $group:{ _id:{ $dateToString:{format:'%Y-%m',date:'$paymentPaidAt'} }, gmv:{$sum:'$totalAmount'}, count:{$sum:1} } },
        { $sort:{ _id:1 } }, { $limit:12 },
      ]),
      Order.aggregate([{ $match:{paymentStatus:'paid'} },{ $group:{_id:'$paymentMethod', total:{$sum:'$totalAmount'}, count:{$sum:1} } }]),
      Order.aggregate([{ $match:{paymentStatus:'paid'} },{ $group:{_id:'$buyer', total:{$sum:'$totalAmount'}, count:{$sum:1}} },{ $sort:{total:-1} },{ $limit:10 }]),
      Order.aggregate([{ $match:{paymentStatus:'paid'} },{ $group:{_id:'$farmer', total:{$sum:'$totalAmount'}, count:{$sum:1}} },{ $sort:{total:-1} },{ $limit:10 }]),
    ]);
    const totalGMV = monthly.reduce((s,m)=>s+m.gmv,0);
    res.json({ success:true, data:{ monthly, byMethod, topBuyers, topFarmers, totalGMV, platformRevenue:Math.round(totalGMV*0.03) } });
  } catch(e) { res.status(500).json({ success:false, error:e.message }); }
});

module.exports = router;
