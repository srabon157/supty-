const express = require('express');
const authMiddleware = require('../middleware/auth');
const { upload, saveImageFile, deleteImageFile } = require('../middleware/upload');
const SiteSettings = require('../models/SiteSettings');
const Album = require('../models/Album');
const Photo = require('../models/Photo');
const Message = require('../models/Message');

const router = express.Router();
router.use(authMiddleware);

const ALLOWED_SETTINGS_FIELDS = [
  'fullName', 'nickname', 'university', 'department', 'degree', 'birthday', 'location',
  'aboutMe', 'hobbies', 'favoriteThings', 'personalQuote', 'heroWelcome', 'heroSubtitle',
  'profileImageUrl', 'themePreset', 'primaryColor', 'secondaryColor', 'accentColor',
  'backgroundGradient', 'fontFamily', 'enableButterflies', 'enableFlowers', 'enableHearts',
  'enableSparkles', 'enableAnimations', 'animationIntensity', 'buttonStyle', 'galleryLayout',
  'navbarStyle', 'showSections', 'email', 'facebook', 'instagram', 'otherLinks',
  'enableContactForm', 'enableAnalytics', 'visitorCount'
];

// GET /api/admin/stats
router.get('/stats', async (_req, res) => {
  try {
    const [totalPhotos, totalAlbums, unreadMessages, settings, recentUploads] = await Promise.all([
      Photo.countDocuments(),
      Album.countDocuments(),
      Message.countDocuments({ read: false }),
      SiteSettings.findOne(),
      Photo.find().sort({ createdAt: -1 }).limit(6).populate('albumId', 'name'),
    ]);

    res.json({
      totalPhotos,
      totalAlbums,
      unreadMessages,
      visitorCount: settings ? settings.visitorCount : 0,
      recentUploads,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load dashboard stats' });
  }
});

// PUT /api/admin/settings
router.put('/settings', async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) settings = new SiteSettings();

    for (const key of ALLOWED_SETTINGS_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) {
        settings[key] = req.body[key];
      }
    }
    await settings.save();
    res.json({ message: 'Settings updated', settings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update settings' });
  }
});

// POST /api/admin/profile-photo
router.post('/profile-photo', upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image file provided' });
    const { imageUrl } = await saveImageFile(req.file);

    let settings = await SiteSettings.findOne();
    if (!settings) settings = new SiteSettings();
    settings.profileImageUrl = imageUrl;
    await settings.save();

    res.json({ message: 'Profile photo updated', profileImageUrl: imageUrl, settings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to upload profile photo' });
  }
});

// ALBUMS CRUD
router.post('/albums', async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: 'Album name is required' });
    const album = await Album.create({ name: name.trim(), description: description || '' });
    res.status(201).json({ album });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create album' });
  }
});

router.put('/albums/:id', async (req, res) => {
  try {
    const { name, description, order } = req.body;
    const album = await Album.findByIdAndUpdate(
      req.params.id,
      { ...(name !== undefined && { name }), ...(description !== undefined && { description }), ...(order !== undefined && { order }) },
      { new: true }
    );
    if (!album) return res.status(404).json({ message: 'Album not found' });
    res.json({ album });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update album' });
  }
});

router.delete('/albums/:id', async (req, res) => {
  try {
    await Photo.updateMany({ albumId: req.params.id }, { $set: { albumId: null } });
    await Album.findByIdAndDelete(req.params.id);
    res.json({ message: 'Album deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete album' });
  }
});

// PHOTOS CRUD
router.post('/photos', upload.array('photos', 20), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please select at least one photo' });
    }

    const { albumId, category, caption, featured } = req.body;
    const count = await Photo.countDocuments();
    const createdPhotos = [];

    for (let i = 0; i < req.files.length; i++) {
      const file = req.files[i];
      const { imageUrl, publicId } = await saveImageFile(file);
      const photo = await Photo.create({
        title: file.originalname.replace(/\.[^/.]+$/, ''),
        caption: caption || '',
        imageUrl,
        publicId,
        albumId: albumId && albumId !== 'none' ? albumId : null,
        category: category || 'Memories',
        featured: featured === 'true' || featured === true,
        order: count + i,
      });
      createdPhotos.push(photo);
    }

    res.status(201).json({ message: `${createdPhotos.length} photo(s) uploaded`, photos: createdPhotos });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to upload photos' });
  }
});

router.put('/photos/reorder', async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) return res.status(400).json({ message: 'orderedIds array required' });

    const ops = orderedIds.map((id, index) => ({
      updateOne: { filter: { _id: id }, update: { $set: { order: index } } },
    }));
    await Photo.bulkWrite(ops);
    res.json({ message: 'Photos reordered' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reorder photos' });
  }
});

router.put('/photos/:id', async (req, res) => {
  try {
    const { title, caption, albumId, category, featured, order } = req.body;
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (caption !== undefined) updateData.caption = caption;
    if (category !== undefined) updateData.category = category;
    if (featured !== undefined) updateData.featured = featured;
    if (order !== undefined) updateData.order = order;
    if (albumId !== undefined) {
      updateData.albumId = albumId === 'none' || albumId === '' ? null : albumId;
    }

    const photo = await Photo.findByIdAndUpdate(req.params.id, updateData, { new: true }).populate('albumId', 'name');
    if (!photo) return res.status(404).json({ message: 'Photo not found' });
    res.json({ photo });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update photo' });
  }
});

router.delete('/photos/:id', async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);
    if (!photo) return res.status(404).json({ message: 'Photo not found' });

    await deleteImageFile(photo.publicId, photo.imageUrl);
    await Photo.findByIdAndDelete(req.params.id);
    res.json({ message: 'Photo deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete photo' });
  }
});

// MESSAGES
router.get('/messages', async (_req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.json({ messages });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load messages' });
  }
});

router.patch('/messages/:id/read', async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { read: Boolean(req.body.read) },
      { new: true }
    );
    if (!message) return res.status(404).json({ message: 'Message not found' });
    res.json({ message });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update message' });
  }
});

router.delete('/messages/:id', async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete message' });
  }
});

module.exports = router;
