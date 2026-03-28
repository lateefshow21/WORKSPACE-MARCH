const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const { protect } = require('../middlewares/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = req.query.type === 'avatar' ? 'uploads/avatars' : 'uploads/files';
    require('fs').mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/csv'];
    cb(null, allowed.includes(file.mimetype));
  },
});

router.post('/', protect, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded or invalid type' });
  res.json({
    success: true,
    data: {
      url: `/${req.file.path}`,
      name: req.file.originalname,
      size: req.file.size,
      type: req.file.mimetype,
    },
  });
});

router.post('/multiple', protect, upload.array('files', 10), (req, res) => {
  if (!req.files?.length) return res.status(400).json({ success: false, message: 'No files uploaded' });
  res.json({
    success: true,
    data: req.files.map(f => ({ url: `/${f.path}`, name: f.originalname, size: f.size, type: f.mimetype })),
  });
});

module.exports = router;
