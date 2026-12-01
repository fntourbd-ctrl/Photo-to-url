const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = (process.env.BASE_URL || '').replace(/\/$/, '');
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Public API CORS: allows other websites/apps to call this upload API.
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type'] }));
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/images', express.static(UPLOAD_DIR, { maxAge: '7d' }));

const allowed = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = ({ 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' })[file.mimetype] || '.img';
    cb(null, crypto.randomBytes(16).toString('hex') + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => cb(null, allowed.has(file.mimetype))
});

app.get('/api/health', (_req, res) => res.json({ success: true, service: 'PIXORA Image Server', status: 'online' }));
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'Please upload a supported image (JPEG, PNG, WebP or GIF).' });
  const base = BASE_URL || `${req.protocol}://${req.get('host')}`;
  const url = `${base}/images/${encodeURIComponent(req.file.filename)}`;
  res.json({ success: true, url, filename: req.file.filename, size: req.file.size, mimeType: req.file.mimetype });
});
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) return res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ success: false, error: err.code === 'LIMIT_FILE_SIZE' ? 'File is over the 8 MB limit.' : err.message });
  console.error(err);
  res.status(500).json({ success: false, error: 'Server error. Please try again.' });
});
app.listen(PORT, () => console.log(`PIXORA Image Server running on port ${PORT}`));
