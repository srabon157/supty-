const multer = require('multer');
const path = require('path');
const os = require('os');
const fs = require('fs');
const cloudinary = require('cloudinary').v2;

const useCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (useCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const uploadsDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'supty-uploads')
  : path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `supty-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPEG, PNG, WebP, GIF) are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB per image
});

async function saveImageFile(file) {
  if (useCloudinary) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'supty-portfolio',
      transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    });
    fs.unlink(file.path, () => {});
    return { imageUrl: result.secure_url, publicId: result.public_id };
  }
  return { imageUrl: `/uploads/${file.filename}`, publicId: file.filename };
}

async function deleteImageFile(publicId, imageUrl) {
  if (useCloudinary && publicId) {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (err) {
      console.error('Cloudinary delete error:', err.message);
    }
    return;
  }
  if (imageUrl && imageUrl.startsWith('/uploads/') && !imageUrl.includes('profile-default.jpg')) {
    const filePath = path.join(uploadsDir, path.basename(imageUrl));
    fs.unlink(filePath, () => {});
  }
}

module.exports = { upload, saveImageFile, deleteImageFile };
