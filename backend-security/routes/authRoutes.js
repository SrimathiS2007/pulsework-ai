const express = require("express");
const c = require("../controllers/authController");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/authMiddleware");
const { authLimiter } = require("../middleware/rateLimiter");
const v = require("../validators/authValidators");

const router = express.Router();

router.post("/register", authLimiter, validate(v.registerSchema), c.register);
router.post("/login", authLimiter, validate(v.loginSchema), c.login);
router.post("/refresh", c.refresh);
router.post("/logout", c.logout);
router.post(
  "/forgot-password",
  authLimiter,
  validate(v.forgotSchema),
  c.forgotPassword
);
router.post(
  "/reset-password/:token",
  authLimiter,
  validate(v.resetSchema),
  c.resetPassword
);

router.get("/me", protect, c.me);
router.put(
  "/update-password",
  protect,
  validate(v.updatePasswordSchema),
  c.updatePassword
);
router.post("/logout-all", protect, c.logoutAll);
router.get("/sessions", protect, c.getSessions);
router.delete("/sessions/:id", protect, c.revokeSession);

module.exports = router;
