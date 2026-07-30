const r = require('express').Router();
const upload = require('../middleware/upload');
const { protect, admin } = require('../middleware/auth');
r.post('/', protect, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file' });
  const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  res.status(201).json({ url });
});
r.post('/multiple', protect, admin, upload.array('images', 8), (req, res) => {
  const urls = (req.files || []).map((f) => `${req.protocol}://${req.get('host')}/uploads/${f.filename}`);
  res.status(201).json({ urls });
});
module.exports = r;
