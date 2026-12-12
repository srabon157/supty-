const express = require('express');
const SiteSettings = require('../models/SiteSettings');
const Album = require('../models/Album');
const Photo = require('../models/Photo');
const Message = require('../models/Message');

const router = express.Router();

// GET /api/public/site
router.get('/site', async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({});
    }
    if (req.query.visit === 'true' && settings.enableAnalytics !== false) {
      settings.visitorCount += 1;
      await settings.save();
    }
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load site settings' });
  }
});

// GET /api/public/gallery
router.get('/gallery', async (req, res) => {
  try {
    const { albumId, category, search, featured, limit, page } = req.query;
    const filter = {};
    if (albumId && albumId !== 'all') filter.albumId = albumId;
    if (category && category !== 'all') filter.category = category;
    if (featured === 'true') filter.featured = true;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { caption: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    let query = Photo.find(filter)
      .populate('albumId', 'name')
      .sort({ order: 1, createdAt: -1 });

    if (limit) {
      const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 24));
      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
    }

    const [albums, photos, categories] = await Promise.all([
      Album.find().sort({ order: 1, createdAt: -1 }),
      query,
      Photo.distinct('category'),
    ]);

    res.json({ albums, photos, categories: categories.filter(Boolean) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load gallery' });
  }
});

// POST /api/public/contact
router.post('/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }
    const saved = await Message.create({
      name: String(name).trim().slice(0, 120),
      email: String(email).trim().slice(0, 160),
      message: String(message).trim().slice(0, 2000),
    });
    res.status(201).json({ message: 'Message sent successfully!', data: saved });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send message' });
  }
});

module.exports = router;
