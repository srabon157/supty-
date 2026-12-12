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

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Supty Portfolio API is running' });
});

// Global error handler (including Multer file size / type errors)
app.use((err, _req, res, _next) => {
  const status = err.status || 400;
  res.status(status).json({ message: err.message || 'Server error' });
});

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

let mongodInstance = null;

async function connectDatabase() {
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/supty_portfolio';
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    console.log('Connected to MongoDB');
  } catch (err) {
    console.warn(`Local/configured MongoDB unavailable (${err.message}). Starting persistent embedded MongoDB...`);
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

const PORT = process.env.PORT || 5000;

connectDatabase()
  .then(async () => {
    await seedDatabase();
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
