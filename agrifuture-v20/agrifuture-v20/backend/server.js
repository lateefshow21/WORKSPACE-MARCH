'use strict';
/**
 * Agrifuture v20.0 · Ultimate Edition
 * Express + Mongoose — Production-grade, error-free server
 */
require('dotenv').config();
const express    = require('express');
const mongoose   = require('mongoose');
const cors       = require('cors');
const helmet     = require('helmet');
const rateLimit  = require('express-rate-limit');
const path       = require('path');
const crypto     = require('crypto');
require('express-async-errors');

const app = express();

/* ── Security ─────────────────────────────────────────────────── */
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false,
}));

/* ── CORS ─────────────────────────────────────────────────────── */
const ALLOWED = (
  process.env.ALLOWED_ORIGINS ||
  process.env.CLIENT_URL ||
  'http://localhost:5173,http://localhost:3000'
).split(',').map(o => o.trim());

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || ALLOWED.includes(origin) || process.env.NODE_ENV === 'development')
      return cb(null, true);
    cb(new Error('CORS policy violation'));
  },
  credentials: true,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization','X-Request-ID','X-API-Key'],
  exposedHeaders: ['X-Total-Count','X-Response-Time','X-Request-ID'],
}));
app.options('*', cors());

/* ── Request ID & timing ──────────────────────────────────────── */
app.use((req, _, next) => {
  req.requestId = req.headers['x-request-id'] || crypto.randomUUID();
  req.startTime = Date.now();
  next();
});

/* ── Body parsers ─────────────────────────────────────────────── */
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

/* ── Rate limiters ────────────────────────────────────────────── */
const mkLim = (mins, max, msg) => rateLimit({
  windowMs: mins * 60000, max,
  message: { success: false, message: msg },
  standardHeaders: true, legacyHeaders: false,
  keyGenerator: req => req.headers['x-forwarded-for']?.split(',')[0] || req.ip,
});
const globalLim = mkLim(15, 500, 'Too many requests. Please slow down.');
const authLim   = mkLim(15, 20,  'Too many auth attempts. Try again in 15 mins.');
const uploadLim = mkLim(1,  20,  'Upload limit reached. Wait 1 minute.');
const reportLim = mkLim(60, 10,  'Report generation limit reached.');

/* ── Request logger ───────────────────────────────────────────── */
if (process.env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    res.on('finish', () => {
      const ms = Date.now() - req.startTime;
      res.setHeader('X-Response-Time', `${ms}ms`);
      res.setHeader('X-Request-ID', req.requestId);
      if (process.env.LOG_LEVEL !== 'silent') {
        const c = res.statusCode >= 500 ? '\x1b[31m' : res.statusCode >= 400 ? '\x1b[33m' : '\x1b[32m';
        console.log(`${c}${req.method} ${req.path} ${res.statusCode} ${ms}ms\x1b[0m`);
      }
    });
    next();
  });
}

/* ── Static files ─────────────────────────────────────────────── */
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: '7d' }));

/* ── MongoDB ──────────────────────────────────────────────────── */
const connectDB = async (attempt = 1) => {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || 'mongodb://localhost:27017/agrifuture_v20',
      { serverSelectionTimeoutMS: 5000, socketTimeoutMS: 45000 }
    );
    console.log('\x1b[32m✓ MongoDB → agrifuture_v20\x1b[0m');
  } catch (err) {
    console.error(`✗ MongoDB attempt ${attempt}/5: ${err.message}`);
    if (attempt < 5) { await new Promise(r => setTimeout(r, 3000 * attempt)); return connectDB(attempt + 1); }
    process.exit(1);
  }
};
connectDB();

/* ── Health endpoint ──────────────────────────────────────────── */
app.get('/api/health', (_, res) => res.json({
  status: 'ok', version: '20.0.0', edition: 'Ultimate Edition',
  env: process.env.NODE_ENV || 'development',
  uptime: fmtUp(process.uptime()),
  db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  dbName: 'agrifuture_v20',
  memory: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
  timestamp: new Date().toISOString(),
}));

/* ── Apply global rate limit ──────────────────────────────────── */
app.use('/api/', globalLim);
app.use('/api/auth/login',           authLim);
app.use('/api/auth/register',        authLim);
app.use('/api/auth/forgot-password', authLim);
app.use('/api/uploads',              uploadLim);
app.use('/api/reports',              reportLim);

/* ══════════════════════════════════════════════════════════════
   ROUTES — Core
══════════════════════════════════════════════════════════════ */
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/dashboard',  require('./routes/dashboard'));

/* ── Farmer core ──────────────────────────────────────────────── */
app.use('/api/fields',         require('./routes/fields'));
app.use('/api/harvests',       require('./routes/harvests'));
app.use('/api/tasks',          require('./routes/tasks'));
app.use('/api/financial',      require('./routes/financial'));
app.use('/api/equipment',      require('./routes/equipment'));
app.use('/api/pest-reports',   require('./routes/pests'));
app.use('/api/inventory',      require('./routes/inventory'));
app.use('/api/crop-schedules', require('./routes/crop-schedules'));
app.use('/api/crop-calendar',  require('./routes/crop-calendar'));
app.use('/api/sales-orders',   require('./routes/sales-orders'));
app.use('/api/livestock',      require('./routes/livestock'));
app.use('/api/lab-results',    require('./routes/lab-results'));
app.use('/api/prescriptions',  require('./routes/prescriptions'));
app.use('/api/drone-operations', require('./routes/drone-operations'));

/* ── Intelligence & IoT ───────────────────────────────────────── */
app.use('/api/ai-advisor',          require('./routes/ai-advisor'));
app.use('/api/sensor-hub',          require('./routes/sensor-hub'));
app.use('/api/sensors',             require('./routes/sensors'));
app.use('/api/iot-devices',         require('./routes/iot-devices'));
app.use('/api/forecasting',         require('./routes/forecasting'));
app.use('/api/market-intelligence', require('./routes/market-intelligence'));
app.use('/api/weather',             require('./routes/weather'));

/* ── Sustainability ───────────────────────────────────────────── */
app.use('/api/carbon-credits', require('./routes/carbon-credits'));
app.use('/api/compliance',     require('./routes/compliance'));
app.use('/api/financing',      require('./routes/financing'));
app.use('/api/traceability',   require('./routes/traceability'));

/* ── Marketplace core ─────────────────────────────────────────── */
app.use('/api/products',   require('./routes/products'));
app.use('/api/orders',     require('./routes/orders'));
app.use('/api/shipments',  require('./routes/shipments'));
app.use('/api/disputes',   require('./routes/disputes'));
app.use('/api/payments',   require('./routes/payments'));
app.use('/api/invoices',   require('./routes/invoices'));
app.use('/api/contracts',  require('./routes/contracts'));
app.use('/api/reviews',    require('./routes/reviews'));
app.use('/api/markets',    require('./routes/markets'));

/* ── Platform & Infra ─────────────────────────────────────────── */
app.use('/api/platform',       require('./routes/platform'));
app.use('/api/analytics',      require('./routes/analytics'));
app.use('/api/reports',        require('./routes/reports'));
app.use('/api/reports-v2',     require('./routes/reports-v2'));
app.use('/api/notifications',  require('./routes/notifications'));
app.use('/api/alerts',         require('./routes/alerts'));
app.use('/api/audit',          require('./routes/audit'));
app.use('/api/uploads',        require('./routes/uploads'));
app.use('/api/teams',          require('./routes/teams'));
app.use('/api/supply-chain',   require('./routes/supply-chain'));
app.use('/api/integrations',   require('./routes/integrations'));
app.use('/api/webhooks',       require('./routes/webhooks'));
app.use('/api/subscriptions',  require('./routes/subscriptions'));

/* ══════════════════════════════════════════════════════════════
   ROUTES — v18 Diamond Extended (role-specific)
══════════════════════════════════════════════════════════════ */
app.use('/api', require('./routes/v20-farmer-routes'));
app.use('/api', require('./routes/v20-buyer-routes'));
app.use('/api', require('./routes/v20-transporter-routes'));
app.use('/api', require('./routes/v20-admin-routes'));

/* ── 404 ──────────────────────────────────────────────────────── */
app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found.` })
);

/* ── Global error handler ─────────────────────────────────────── */
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  const rid = req.requestId || '?';
  let status  = err.statusCode || err.status || 500;
  let message = err.message || 'Internal server error';
  let errors  = null;

  if (err.name === 'ValidationError') {
    status  = 422; message = 'Validation failed';
    errors  = Object.values(err.errors).map(e => ({ field: e.path, message: e.message }));
  } else if (err.code === 11000) {
    status  = 409;
    const f = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${f} already exists.`;
  } else if (err.name === 'CastError') {
    status  = 400; message = `Invalid ${err.path}: "${err.value}"`;
  } else if (err.name === 'JsonWebTokenError') {
    status  = 401; message = 'Invalid authentication token.';
  } else if (err.name === 'TokenExpiredError') {
    status  = 401; message = 'Session expired. Please log in again.';
  } else if (err.name === 'MulterError') {
    status  = 400; message = err.code === 'LIMIT_FILE_SIZE' ? 'File too large. Max 10MB.' : err.message;
  }

  if (status >= 500) console.error(`[${rid}]`, err.stack || err);
  res.status(status).json({ success: false, message, ...(errors && { errors }), requestId: rid });
});

/* ── Helpers ──────────────────────────────────────────────────── */
function fmtUp(s) {
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d}d ${h}h ${m}m`;
}

/* ── Graceful shutdown ────────────────────────────────────────── */
const shutdown = async (sig) => {
  console.log(`\n${sig} — shutting down gracefully…`);
  try { await mongoose.connection.close(); } catch (_) {}
  process.exit(0);
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));
process.on('unhandledRejection', r  => console.error('Unhandled rejection:', r));
process.on('uncaughtException',  e  => { console.error('Uncaught exception:', e); process.exit(1); });

/* ── Start ────────────────────────────────────────────────────── */
const PORT = parseInt(process.env.PORT, 10) || 5000;
app.listen(PORT, () => {
  console.log(`\n\x1b[32m🌾 Agrifuture v20.0 · Ultimate Edition — port ${PORT}\x1b[0m`);
  console.log(`   ENV:    ${process.env.NODE_ENV || 'development'}`);
  console.log(`   DB:     ${process.env.MONGO_URI || 'mongodb://localhost:27017/agrifuture_v20'}`);
  console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
