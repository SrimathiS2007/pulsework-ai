const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const Session = require("../models/Session");

const DAY = 24 * 60 * 60 * 1000;
const refreshDays = () => Number(process.env.REFRESH_TOKEN_DAYS) || 7;
const isProd = () => process.env.NODE_ENV === "production";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// Access token = userId + role + expiry, signed with the secret key
const signAccessToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRES || "15m",
  });

// Refresh token: only its hash is stored in the database (one row per device)
const createSession = async (user, req) => {
  const session = new Session({
    user: user._id,
    tokenHash: "pending",
    userAgent: req.headers["user-agent"] || "unknown",
    ip: req.ip,
    expiresAt: new Date(Date.now() + refreshDays() * DAY),
  });

  const refreshToken = jwt.sign(
    { id: user._id, sid: session._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: `${refreshDays()}d` }
  );

  session.tokenHash = hashToken(refreshToken);
  await session.save();
  return refreshToken;
};

const cookieBase = () => ({
  httpOnly: true, // JavaScript cannot read it (blocks XSS theft)
  secure: isProd(), // HTTPS only in production
  sameSite: isProd() ? "none" : "lax",
  path: "/api/auth",
});

const setRefreshCookie = (res, token) =>
  res.cookie("refreshToken", token, {
    ...cookieBase(),
    maxAge: refreshDays() * DAY,
  });

const clearRefreshCookie = (res) =>
  res.clearCookie("refreshToken", cookieBase());

module.exports = {
  hashToken,
  signAccessToken,
  createSession,
  setRefreshCookie,
  clearRefreshCookie,
};
