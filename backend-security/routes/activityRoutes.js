const express = require("express");
const Activity = require("../models/Activity");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect); // login required

// Members see only their own activity, the manager sees everyone's
router.get("/", async (req, res) => {
  try {
    const filter = req.user.role === "manager" ? {} : { user: req.user._id };
    const items = await Activity.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(items);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;