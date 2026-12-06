import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import 'dotenv/config';
import connectDB from './utils/mongodb.js';
import connectCloudinary from './utils/cloudinary.js';
import adminRouter from './routes/adminRoute.js';
import doctorRouter from './routes/doctorRoute.js';
import userRouter from './routes/userRouter.js';

const app = express();
const PORT = process.env.PORT || 8000;
const isProd = process.env.NODE_ENV === 'production';

const normalizeOrigin = (value) => String(value || '').trim().replace(/\/$/, '');
const allowedOrigins = [process.env.FRONTEND_URL, process.env.ADMIN_URL, process.env.CLIENT_URL]
  .map(normalizeOrigin)
  .filter(Boolean);
const localhostOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

app.disable('x-powered-by');
if (isProd) app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));
app.use(cors({
  origin(origin, callback) {
    // Allow non-browser clients and configured local apps.
    const normalized = normalizeOrigin(origin);
    const allowLocal = !isProd && localhostOrigin.test(normalized);
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(normalized) || allowLocal) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}));

// Basic security headers (no extra dependency required).
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  if (isProd) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});

// Minimal in-memory rate limit for auth endpoints.
const rateBuckets = new Map();
const rateLimit = ({ windowMs, max }) => (req, res, next) => {
  const key = `${req.ip}:${req.path}`;
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return next();
  }
  entry.count += 1;
  if (entry.count > max) {
    return res.status(429).json({ success: false, message: 'Too many requests. Please try again later.' });
  }
  next();
};

app.use('/api/user/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }));
app.use('/api/user/register', rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }));
app.use('/api/user/forgot-password', rateLimit({ windowMs: 15 * 60 * 1000, max: 10 }));
app.use('/api/user/reset-password', rateLimit({ windowMs: 15 * 60 * 1000, max: 10 }));
app.use('/api/admin/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }));
app.use('/api/doctor/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }));

app.get('/api/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(dbConnected ? 200 : 503).json({
    success: dbConnected,
    status: dbConnected ? 'ok' : 'degraded',
    db: dbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/admin', adminRouter);
app.use('/api/doctor', doctorRouter);
app.use('/api/user', userRouter);

app.get('/', (req, res) => {
  res.send('Doctors Suite API is running');
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
  if (err?.message === 'Not allowed by CORS') {
    return res.status(403).json({ success: false, message: 'Origin not allowed' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'Request payload is too large.' });
  }
  console.error('Unhandled error:', err);
  const message = isProd ? 'Internal server error' : (err?.message || 'Internal server error');
  res.status(err?.status || 500).json({ success: false, message });
});

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET_KEY) {
      throw new Error('JWT_SECRET_KEY is not set');
    }
    await connectDB();
    connectCloudinary();
    app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
