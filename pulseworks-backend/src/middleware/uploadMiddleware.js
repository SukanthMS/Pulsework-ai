const multer = require('multer');

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

// Store uploaded file in memory briefly before streaming directly to Cloudinary
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      const error = new Error('Only JPEG, PNG, WEBP, or GIF image files are allowed.');
      error.statusCode = 400;
      return cb(error);
    }
    return cb(null, true);
  },
});

const uploadTaskAttachment = upload.single('attachment');

module.exports = {
  MAX_FILE_SIZE_BYTES,
  uploadTaskAttachment,
};
