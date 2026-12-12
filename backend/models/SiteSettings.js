const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema({
  // Personal Information
  fullName: { type: String, default: 'Zaysha Jahan Supty' },
  nickname: { type: String, default: 'Supty' },
  university: { type: String, default: 'Stamford University Bangladesh' },
  department: { type: String, default: 'Business Administration' },
  degree: { type: String, default: 'Bachelor of Business Administration (BBA)' },
  birthday: { type: String, default: '' },
  location: { type: String, default: 'Dhaka, Bangladesh' },
  aboutMe: {
    type: String,
    default: 'Welcome to my little corner of the internet. I am a dreamer who loves capturing soft moments, sunlit afternoons, and the quiet magic of everyday life.'
  },
  hobbies: {
    type: [String],
    default: ['Photography', 'Journaling', 'Music', 'Aesthetic Cafes']
  },
  favoriteThings: {
    type: [String],
    default: ['Pastel Sunsets', 'Butterflies', 'Fresh Flowers', 'Warm Coffee']
  },
  personalQuote: {
    type: String,
    default: 'Every picture tells a story, and every moment becomes a beautiful memory.'
  },

  // Hero Content
  heroWelcome: { type: String, default: 'Welcome to My Little World' },
  heroSubtitle: {
    type: String,
    default: 'Every picture tells a story, and every moment becomes a beautiful memory.'
  },
  profileImageUrl: { type: String, default: '/uploads/profile-default.jpg' },

  // Appearance & 3D Controls
  themePreset: { type: String, default: 'dreamy-pink' },
  primaryColor: { type: String, default: '#f472b6' },
  secondaryColor: { type: String, default: '#c084fc' },
  accentColor: { type: String, default: '#7dd3fc' },
  backgroundGradient: {
    type: String,
    default: 'linear-gradient(135deg, #fff1f5 0%, #f5f3ff 45%, #e0f2fe 100%)'
  },
  fontFamily: { type: String, default: 'Cormorant Garamond' },
  enableButterflies: { type: Boolean, default: true },
  enableFlowers: { type: Boolean, default: true },
  enableHearts: { type: Boolean, default: true },
  enableSparkles: { type: Boolean, default: true },
  enableAnimations: { type: Boolean, default: true },
  animationIntensity: { type: String, enum: ['subtle', 'normal', 'dreamy'], default: 'dreamy' },
  buttonStyle: { type: String, enum: ['pill', 'glass', 'soft'], default: 'pill' },
  galleryLayout: { type: String, enum: ['masonry', 'grid', 'polaroid'], default: 'masonry' },
  navbarStyle: { type: String, enum: ['floating', 'solid'], default: 'floating' },
  showSections: {
    hero: { type: Boolean, default: true },
    about: { type: Boolean, default: true },
    gallery: { type: Boolean, default: true },
    contact: { type: Boolean, default: true },
  },

  // Contact & Socials
  email: { type: String, default: 'hello@supty.world' },
  facebook: { type: String, default: 'https://facebook.com' },
  instagram: { type: String, default: 'https://instagram.com' },
  otherLinks: {
    type: [{
      platform: String,
      url: String,
      enabled: { type: Boolean, default: true }
    }],
    default: []
  },
  enableContactForm: { type: Boolean, default: true },

  // Analytics
  enableAnalytics: { type: Boolean, default: true },
  visitorCount: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
