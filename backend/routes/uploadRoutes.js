const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(
      null,
      `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

function checkFileType(file, cb) {
  const filetypes = /jpg|jpeg|png|webp/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb('Images only! Supported formats: jpg, jpeg, png, webp');
  }
}

const upload = multer({
  storage,
  fileFilter: function (res, file, cb) {
    checkFileType(file, cb);
  },
}).single('image');

router.post('/', protect, admin, (req, res) => {
  upload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      console.log(err);
      res.status(500);
      res.json({ error: err.message });
    } else if (err) {
      console.log(err);
      res.status(500);
      res.json({ error: err.message });
    }
    const normalizedPath = `/${req.file.path.replace(/\\/g, '/')}`;
    res.send(normalizedPath);
  });
});

module.exports = router;
