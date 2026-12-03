const multer = require("multer");
const cloudinary = require("../config/cloudinaryConfig");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed"));
  },
});

const uploadToCloudinary = (req, res, next) => {
  if (!req.file) return next();

  const stream = cloudinary.uploader.upload_stream(
    { folder: "pulseworks" },
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Upload failed", error: err.message });
      }
      req.imageUrl = result.secure_url;
      next();
    }
  );

  stream.end(req.file.buffer);
};

module.exports = { upload, uploadToCloudinary };