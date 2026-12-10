const express = require("express");
const {
  getUsers,
  updateUserRole,
  deleteUser,
} = require("../controllers/adminUserController");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const { roleSchema } = require("../validators/authValidators");
const pendingLogins = require("../utils/pendingLogins");
const User = require("../models/User");
const logger = require("../utils/logger");

const router = express.Router();

router.use(protect, authorize("manager"));

router.get("/users", getUsers);
router.put("/users/:id/role", validate(roleSchema), updateUserRole);
router.delete("/users/:id", deleteUser);

router.get("/pending-logins", (req, res) => {
  const list = Array.from(pendingLogins.values()).map((r) => ({
    id: r.id,
    user: r.user,
    createdAt: r.createdAt,
  }));
  res.json(list);
});

router.post("/approve/:id", async (req, res) => {
  const item = pendingLogins.get(req.params.id);
  if (!item) return res.status(404).json({ message: "Request not found" });

  const team = String(req.body.team || "Full Stack").trim().slice(0, 50);
  const io = req.app.get("io");

  // Save the team on the member's account
  try {
    await User.findOneAndUpdate({ email: item.user.email }, { team });
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }

  io.emit(`signin-approved-${item.id}`, {
    accessToken: item.accessToken,
    user: { ...item.user, team },
    team,
  });

  logger.auth.info("Member approved", {
    member: item.user.email,
    team,
    by: req.user.email,
  });

  pendingLogins.delete(req.params.id);
  res.json({ message: `Approved "${item.user.name}" and assigned to ${team}.` });
});

router.post("/decline/:id", (req, res) => {
  const item = pendingLogins.get(req.params.id);
  if (!item) return res.status(404).json({ message: "Request not found" });

  const io = req.app.get("io");
  io.emit(`signin-declined-${item.id}`, {
    message: "Manager declined your sign-in request.",
  });

  logger.auth.warn("Member declined", {
    member: item.user.email,
    by: req.user.email,
  });

  pendingLogins.delete(req.params.id);
  res.json({ message: `Declined "${item.user.name}".` });
});

module.exports = router;