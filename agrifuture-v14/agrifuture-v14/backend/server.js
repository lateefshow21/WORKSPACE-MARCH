'use strict';
const express       = require('express');
const mongoose      = require('mongoose');
const cors          = require('cors');
const helmet        = require('helmet');
const rateLimit     = require('express-rate-limit');
const path          = require('path');
const crypto        = require('crypto');
require('express-async-errors');

const app = express();

// ── Security headers ─────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));

// ── CORS ──────────────────────────────────────────────────────────
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || process.env.CLIENT_URL || 'http://localhost:5173').split(',').map(o => o.trim());
app.use(cors({
  origin: (origin, cb) => { if (!origin || ALLOWED_ORIGINS.includes(origin) || process.env.NODE_ENV === 'development') return cb(null, true); cb(new Error('CORS policy violation')); },
  credentials: true,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization','X-Request-ID','X-API-Key'],
  exposedHeaders: ['X-Total-Count','X-Response-Time','X-Request-ID'],
}));
app.options('*', cors());

// ── Request ID & timing ───────────────────────────────────────────
app.use((req, _, next) => {
  req.requestId = req.headers['x-request-id'] || crypto.randomUUID();
  req.startTime = Date.now();
  next();
});
app.use((_, res, next) => {
  res.on('finish', () => { /* timing already sent */ });
  next();
});

// ── Body parser ───────────────────────────────────────────────────
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// ── Rate limiters ──────────────────────────────────────────────────
const makeLimiter = (windowMin, max, msg) => rateLimit({
  windowMs: windowMin * 60 * 1000, max, message: { success: false, message: msg },
  standardHeaders: true, legacyHeaders: false,
  keyGenerator: req => req.headers['x-forwarded-for']?.split(',')[0] || req.ip,
});
const globalLimiter  = makeLimiter(15, 500,  'Too many requests, slow down.');
const authLimiter    = makeLimiter(15, 20,   'Too many auth attempts. Try again in 15 minutes.');
const uploadLimiter  = makeLimiter(1,  20,   'Upload limit reached. Try again in 1 minute.');
const reportLimiter  = makeLimiter(60, 10,   'Report generation limit reached.');
const apiKeyLimiter  = makeLimiter(1,  1000, 'API key rate limit exceeded.');

// ── Request logger ─────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const ms = Date.now() - start;
      res.setHeader('X-Response-Time', `${ms}ms`);
      res.setHeader('X-Request-ID', req.requestId);
      if (process.env.LOG_LEVEL !== 'silent') {
        const color = res.statusCode >= 500 ? '\x1b[31m' : res.statusCode >= 400 ? '\x1b[33m' : '\x1b[32m';
        console.log(`${color}${req.method} ${req.path} ${res.statusCode} ${ms}ms\x1b[0m`);
      }
    });
    next();
  });
}

// ── Static files ──────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: '7d' }));

// ── DB connect ────────────────────────────────────────────────────
const connectDB = async (attempt = 1) => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/agrifuture_v14', {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log('\x1b[32m✓ MongoDB connected\x1b[0m');
  } catch (err) {
    console.error(`✗ MongoDB connection failed (attempt ${attempt}/5): ${err.message}`);
    if (attempt < 5) { await new Promise(r => setTimeout(r, 3000 * attempt)); return connectDB(attempt + 1); }
    process.exit(1);
  }
};
connectDB();

// ── Health endpoint ───────────────────────────────────────────────
app.get('/api/health', (_, res) => {
  res.json({
    status: 'ok', version: '10.0.0', env: process.env.NODE_ENV,
    uptime: formatUptime(process.uptime()),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    memory: `${Math.round(process.memoryUsage().heapUsed/1024/1024)}MB`,
    timestamp: new Date().toISOString(),
  });
});

// ── Rate limit + routes ───────────────────────────────────────────
app.use('/api/', globalLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/uploads', uploadLimiter);
app.use('/api/reports', reportLimiter);

// ── Mount routes ──────────────────────────────────────────────────
app.use('/api/auth',           require('./routes/auth'));
app.use('/api/dashboard',      require('./routes/dashboard'));
app.use('/api/fields',         require('./routes/fields'));
app.use('/api/harvests',       require('./routes/harvests'));
app.use('/api/tasks',          require('./routes/tasks'));
app.use('/api/financial',      require('./routes/financial'));
app.use('/api/audit',          require('./routes/audit'));
app.use('/api/equipment',      require('./routes/equipment'));
app.use('/api/pest-reports',   require('./routes/pests'));
app.use('/api/notifications',  require('./routes/notifications'));
app.use('/api/reports',        require('./routes/reports'));
app.use('/api/uploads',        require('./routes/uploads'));
app.use('/api/analytics',      require('./routes/analytics'));
app.use('/api/inventory',      require('./routes/inventory'));
app.use('/api/markets',        require('./routes/markets'));
app.use('/api/crop-schedules', require('./routes/crop-schedules'));
app.use('/api/sales-orders',   require('./routes/sales-orders'));
app.use('/api/weather',        require('./routes/weather'));
app.use('/api/sensors',        require('./routes/sensors'));
app.use('/api/teams',          require('./routes/teams'));

// ── 404 ──────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found.` }));

// ── Error handler ─────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  const reqId = req.requestId || '?';
  let status = err.statusCode || err.status || 500;
  let message = err.message || 'Internal server error';
  let errors = null;

  if (err.name === 'ValidationError') {
    status = 422;
    message = 'Validation failed';
    errors = Object.values(err.errors).map(e => ({ field: e.path, message: e.message }));
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists.`;
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}: "${err.value}"`;
  } else if (err.name === 'JsonWebTokenError') {
    status = 401;
    message = 'Invalid authentication token.';
  } else if (err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Session expired. Please log in again.';
  } else if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File too large. Max 10MB.' : err.message;
  }

  if (status >= 500) console.error(`[${reqId}] ${err.stack || err}`);

  res.status(status).json({ success: false, message, ...(errors && { errors }), requestId: reqId });
});

// ── Helpers ───────────────────────────────────────────────────────
function formatUptime(s) {
  const d = Math.floor(s / 86400), h = Math.floor((s%86400)/3600), m = Math.floor((s%3600)/60);
  return `${d}d ${h}h ${m}m`;
}

// ── Graceful shutdown ─────────────────────────────────────────────
const shutdown = async (signal) => {
  console.log(`\n${signal} received — shutting down gracefully…`);
  try { await mongoose.connection.close(); console.log('MongoDB closed.'); } catch {}
  process.exit(0);
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => { console.error('Unhandled rejection:', reason); });
process.on('uncaughtException',  (err)    => { console.error('Uncaught exception:', err); process.exit(1); });

// ── Start ─────────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT, 10) || 5000;
app.listen(PORT, () => {
  console.log(`\n\x1b[32m🌾 Agrifuture API v14.0.0 running on port ${PORT}\x1b[0m`);
  console.log(`   ENV: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});

module.exports = app;

// ── v7 New Routes ─────────────────────────────────────────────────
app.use('/api/livestock',     require('./routes/livestock'));
app.use('/api/supply-chain',  require('./routes/supply-chain'));
app.use('/api/compliance',    require('./routes/compliance'));
app.use('/api/crop-calendar', require('./routes/crop-calendar'));
// ── v8 Intelligence Routes ─────────────────────────────────────
app.use('/api/ai-advisor',    require('./routes/ai-advisor'));
app.use('/api/lab-results',   require('./routes/lab-results'));
app.use('/api/forecasting',   require('./routes/forecasting'));
app.use('/api/sensor-hub',    require('./routes/sensor-hub'));
// ── v13 Apex Pro Routes ────────────────────────────────────────
const iotDevicesRouter      = require('./routes/iot-devices');
const contractsRouter       = require('./routes/contracts');
const prescriptionsRouter   = require('./routes/prescriptions');
const reportsV2Router       = require('./routes/reports-v2');

app.use('/api/drone-operations',    require('./routes/drone-operations'));
app.use('/api/market-intelligence', require('./routes/market-intelligence'));
app.use('/api/carbon-credits',      require('./routes/carbon-credits'));
app.use('/api/traceability',        require('./routes/traceability'));
app.use('/api/financing',           require('./routes/financing'));
app.use('/api/integrations',        require('./routes/integrations'));
app.use('/api/webhooks',            require('./routes/webhooks'));
app.use('/api/subscriptions',       require('./routes/subscriptions'));
app.use('/api/alerts',              require('./routes/alerts'));
// ── v14 Zenith — Role-based Commerce Routes ───────────────────────
app.use('/api/products',   require('./routes/products'));
app.use('/api/orders',     require('./routes/orders'));
app.use('/api/shipments',  require('./routes/shipments'));
app.use('/api/disputes',   require('./routes/disputes'));
app.use('/api/payments',   require('./routes/payments'));
app.use('/api/invoices',   require('./routes/invoices'));
app.use('/api/reviews',    require('./routes/reviews'));
app.use('/api/platform',   require('./routes/platform'));
