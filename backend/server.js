require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const Admin = require('./models/Admin');
const SiteSettings = require('./models/SiteSettings');

const authRoutes = require('./routes/auth');
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.length === 0) {
      return callback(null, true);
    }
    const cleanOrigin = origin.replace(/\/+$/, '');
    if (allowedOrigins.includes('*') || allowedOrigins.includes(cleanOrigin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

let mongodInstance = null;
let dbReadyPromise = null;

async function seedDatabase() {
  const existingAdmin = await Admin.findOne({ username: 'supty' });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('12345678', 12);
    await Admin.create({ username: 'supty', passwordHash });
    console.log('Seeded initial admin account (username: supty)');
  }

  const existingSettings = await SiteSettings.findOne();
  if (!existingSettings) {
    await SiteSettings.create({});
    console.log('Seeded default site settings for Zaysha Jahan Supty');
  }
}

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;

  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/supty_portfolio';
  const isLocalDefault = MONGODB_URI.includes('127.0.0.1') || MONGODB_URI.includes('localhost');

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
    console.log('Connected to MongoDB');
  } catch (err) {
    if (process.env.VERCEL || (process.env.NODE_ENV === 'production' && !isLocalDefault)) {
      console.error('MongoDB connection failed:', err.message);
      throw err;
    }
    console.warn(`Local MongoDB unavailable (${err.message}). Starting persistent embedded MongoDB...`);
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const dbPath = path.join(__dirname, 'data', 'db');
    fs.mkdirSync(dbPath, { recursive: true });
    mongodInstance = await MongoMemoryServer.create({
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
      },
    });
    const uri = mongodInstance.getUri();
    await mongoose.connect(uri);
    console.log(`Connected to persistent embedded MongoDB at ${dbPath}`);
  }
}

function ensureDbReady() {
  if (!dbReadyPromise) {
    dbReadyPromise = connectDatabase()
      .then(() => seedDatabase())
      .catch((err) => {
        dbReadyPromise = null;
        throw err;
      });
  }
  return dbReadyPromise;
}

// Ensure MongoDB connection & initial seed before handling API requests (needed for serverless)
app.use('/api', async (_req, _res, next) => {
  try {
    await ensureDbReady();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'Supty Portfolio API is running',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// Global error handler (including Multer file size / type errors)
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Server error' });
});

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  ensureDbReady()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Fatal database startup error:', err.message);
      process.exit(1);
    });

  const shutdown = async () => {
    await mongoose.disconnect();
    if (mongodInstance) await mongodInstance.stop();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

module.exports = app;
