const express = require("express");
const multer = require("multer");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed"));
  },
});

router.post("/", protect, upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Please select a file" });
  }

  try {
    const cloud = process.env.CLOUDINARY_CLOUD_NAME || "ca4mqzdw";

    const form = new FormData();
    form.append(
      "file",
      new Blob([req.file.buffer], { type: req.file.mimetype }),
      req.file.originalname
    );
    form.append("upload_preset", "pulseworks_unsigned");
    form.append("folder", "pulseworks");

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
      { method: "POST", body: form }
    );
    const data = await response.json();

    if (!response.ok) {
      console.log("CLOUDINARY ERROR:", response.status, data.error?.message);
      return res.status(502).json({ message: "Image upload failed" });
    }

    res.json({ url: data.secure_url });
  } catch (e) {
    console.log("UPLOAD ERROR:", e.message);
    res.status(500).json({ message: "Image upload failed" });
  }
});

module.exports = router;