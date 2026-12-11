/**
 * uploadMiddleware.js
 *
 * Handles the incoming multipart/form-data upload with multer.
 * Validates extension and size here too, even though the frontend
 * already checks both — a request never has to come from the
 * frontend we built, so the backend checks for itself.
 */

const multer = require('multer');
const path = require('path');
const os = require('os');
const fs = require('fs');

// On Vercel (and other serverless hosts) the project folder is read-only and
// only the system temp folder is writable. Locally we keep using backend/uploads.
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const UPLOAD_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'study-assistant-uploads')
  : path.join(__dirname, '..', 'uploads');

try {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
} catch (err) {
  // Never crash the whole server just because this folder could not be created.
  console.error('[uploadMiddleware] Could not create the upload folder:', err.message);
}

const ALLOWED_EXT = ['pdf', 'ppt', 'pptx', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png'];
const MAX_SIZE = 25 * 1024 * 1024; // 25 MB

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname).toLowerCase());
  }
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).slice(1).toLowerCase();
  if (!ALLOWED_EXT.includes(ext)) {
    const err = new Error('Unsupported file type: .' + ext + '. Allowed types: ' + ALLOWED_EXT.join(', ') + '.');
    err.status = 400;
    return cb(err);
  }
  cb(null, true);
}

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: MAX_SIZE }
});

module.exports = upload;
module.exports.ALLOWED_EXT = ALLOWED_EXT;
module.exports.MAX_SIZE = MAX_SIZE;
