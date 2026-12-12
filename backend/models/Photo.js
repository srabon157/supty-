const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema({
  title: { type: String, default: '', trim: true },
  caption: { type: String, default: '', trim: true },
  imageUrl: { type: String, required: true },
  publicId: { type: String, default: '' },
  albumId: { type: mongoose.Schema.Types.ObjectId, ref: 'Album', default: null },
  category: { type: String, default: 'Memories', trim: true },
  featured: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Photo', photoSchema);
