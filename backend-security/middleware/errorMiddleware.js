const logger = require("../utils/logger");

exports.notFound = (req, res) => {
  logger.warn("Route not found", { method: req.method, url: req.originalUrl });
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

exports.errorHandler = (err, req, res, next) => {
  if (err.code === 11000) {
    logger.warn("Duplicate email", { url: req.originalUrl });
    return res.status(409).json({ message: "Email already registered" });
  }
  if (err.name === "CastError") {
    logger.warn("Invalid id", { url: req.originalUrl });
    return res.status(400).json({ message: "Invalid id" });
  }
  const status = err.status || err.statusCode || 500;

  // 500+ are real server errors, anything lower is a client mistake
  if (status >= 500) {
    logger.error(err.message, { url: req.originalUrl, status, stack: err.stack });
  } else {
    logger.warn(err.message, { url: req.originalUrl, status });
  }

  res.status(status).json({
    message:
      status >= 500 && process.env.NODE_ENV === "production"
        ? "Something went wrong"
        : err.message,
  });
};