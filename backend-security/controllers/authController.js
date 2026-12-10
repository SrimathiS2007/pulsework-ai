const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const Session = require("../models/Session");
const pendingLogins = require("../utils/pendingLogins");
const logger = require("../utils/logger");
const {
  hashToken,
  signAccessToken,
  createSession,
  setRefreshCookie,
  clearRefreshCookie,
} = require("../utils/tokens");

let logActivity = async () => {};
try {
  logActivity = require("../utils/logActivity");
} catch {}

const safeUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
});

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email })) {
      logger.auth.warn("Register failed: email already registered", { email, ip: req.ip });
      return res.status(409).json({ message: "Email already registered" });
    }
    const user = await User.create({ name, email, password });
    logger.auth.info("Registered", { email: user.email, role: user.role, ip: req.ip });
    res
      .status(201)
      .json({ message: "Registered successfully", user: safeUser(user) });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      logger.auth.warn("Login failed: unknown email", { email, ip: req.ip });
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Account lock check
    if (user.lockUntil && user.lockUntil > Date.now()) {
      logger.auth.warn("Login blocked: account is locked", { email: user.email, ip: req.ip });
      return res.status(423).json({
        message: "Account locked due to 3 wrong passwords. Try after 15 minutes.",
      });
    }

    const valid = await user.comparePassword(password);
    if (!valid) {
      user.failedAttempts = (user.failedAttempts || 0) + 1;
      if (user.failedAttempts >= 3) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        await user.save({ validateBeforeSave: false });
        logger.auth.warn("Account locked after 3 wrong passwords", {
          email: user.email,
          ip: req.ip,
        });
        try {
          await logActivity(user._id, "account_locked", `Locked ${user.email} after 3 wrong passwords`);
        } catch {}
        return res.status(423).json({
          message: "Account locked after 3 wrong passwords. Try after 15 minutes.",
        });
      }
      await user.save({ validateBeforeSave: false });
      logger.auth.warn("Login failed: wrong password", {
        email: user.email,
        attempts: user.failedAttempts,
        ip: req.ip,
      });
      return res.status(401).json({
        message: `Invalid email or password (${3 - user.failedAttempts} attempts left)`,
      });
    }

    // Reset lock counter on valid login
    user.failedAttempts = 0;
    user.lockUntil = null;
    await user.save({ validateBeforeSave: false });

    const accessToken = signAccessToken(user);
    const refreshToken = await createSession(user, req);

    // Manager logs in immediately
    if (user.role === "manager") {
      setRefreshCookie(res, refreshToken);
      logger.auth.info("Login success", { email: user.email, role: user.role, ip: req.ip });
      try {
        await logActivity(user._id, "login", `Manager ${user.name} logged in`);
      } catch {}
      return res.json({ accessToken, user: safeUser(user) });
    }

    // Member sends live Socket.IO approval request to Manager
    const requestId = Date.now().toString();
    pendingLogins.set(requestId, {
      id: requestId,
      user: safeUser(user),
      accessToken,
      createdAt: new Date(),
    });

    logger.auth.info("Login waiting for manager approval", {
      email: user.email,
      role: user.role,
      requestId,
      ip: req.ip,
    });

    const io = req.app.get("io");
    io.emit("signin-request", {
      id: requestId,
      user: safeUser(user),
      createdAt: new Date(),
    });

    return res.status(202).json({
      requiresApproval: true,
      requestId,
      message: "Waiting for manager approval...",
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/refresh
exports.refresh = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token" });

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch {
      clearRefreshCookie(res);
      return res.status(401).json({ message: "Session expired, login again" });
    }

    const session = await Session.findById(decoded.sid);
    if (!session || session.tokenHash !== hashToken(token)) {
      await Session.deleteMany({ user: decoded.id });
      clearRefreshCookie(res);
      logger.auth.warn("Refresh token reuse or invalid session", { userId: decoded.id, ip: req.ip });
      return res.status(401).json({ message: "Session invalid, login again" });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      clearRefreshCookie(res);
      return res.status(401).json({ message: "User no longer exists" });
    }

    await session.deleteOne();
    const accessToken = signAccessToken(user);
    const newRefreshToken = await createSession(user, req);
    setRefreshCookie(res, newRefreshToken);

    res.json({ accessToken });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
exports.logout = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        await Session.findByIdAndDelete(decoded.sid);
        logger.auth.info("Logout", { userId: decoded.id, ip: req.ip });
      } catch {}
    }
    clearRefreshCookie(res);
    res.json({ message: "Logged out" });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout-all
exports.logoutAll = async (req, res, next) => {
  try {
    await Session.deleteMany({ user: req.user._id });
    clearRefreshCookie(res);
    logger.auth.info("Logout from all devices", { email: req.user.email, ip: req.ip });
    res.json({ message: "Logged out from all devices" });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.me = (req, res) => {
  res.json({ user: safeUser(req.user) });
};

// GET /api/auth/sessions
exports.getSessions = async (req, res, next) => {
  try {
    const sessions = await Session.find({ user: req.user._id })
      .select("userAgent ip createdAt expiresAt")
      .sort({ createdAt: -1 });
    res.json(sessions);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/auth/sessions/:id
exports.revokeSession = async (req, res, next) => {
  try {
    const session = await Session.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!session) return res.status(404).json({ message: "Session not found" });
    res.json({ message: "Session revoked" });
  } catch (err) {
    next(err);
  }
};

// PUT /api/auth/update-password
exports.updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select("+password");

    if (!(await user.comparePassword(currentPassword))) {
      logger.auth.warn("Password change failed: wrong current password", {
        email: user.email,
        ip: req.ip,
      });
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    await Session.deleteMany({ user: user._id });
    const accessToken = signAccessToken(user);
    const refreshToken = await createSession(user, req);
    setRefreshCookie(res, refreshToken);

    logger.auth.info("Password updated", { email: user.email, ip: req.ip });
    res.json({ message: "Password updated", accessToken });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/forgot-password
exports.forgotPassword = async (req, res, next) => {
  try {
    const response = {
      message: "If that email exists, a reset link has been sent",
    };

    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.json(response);

    const token = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const link = `${process.env.CLIENT_URL}/reset-password/${token}`;
    logger.auth.info("Password reset requested", { email: user.email, ip: req.ip });
    console.log("Password reset link:", link);
    if (process.env.NODE_ENV !== "production") response.devResetLink = link;

    res.json(response);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/reset-password/:token
exports.resetPassword = async (req, res, next) => {
  try {
    const hashed = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      logger.auth.warn("Password reset failed: invalid or expired token", { ip: req.ip });
      return res.status(400).json({ message: "Token is invalid or has expired" });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    await Session.deleteMany({ user: user._id });
    logger.auth.info("Password reset successful", { email: user.email, ip: req.ip });
    res.json({ message: "Password reset successful, please login" });
  } catch (err) {
    next(err);
  }
};