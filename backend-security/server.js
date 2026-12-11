require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

const connectDB = require("./config/dbConfig");
const corsOptions = require("./config/corsConfig");
const sanitize = require("./middleware/sanitize");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const User = require("./models/User");
const logger = require("./utils/logger");

const app = express();
app.set("trust proxy", 1);
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  },
});

app.set("io", io);

connectDB();

// Automatically create 1 Manager and 1 Member account if they don't exist yet
mongoose.connection.once("open", async () => {
  try {
    await User.updateOne({ email: "manager@pulseworks.ai" }, { email: "manager@pulseworks.com" });
    await User.updateOne({ email: "member@pulseworks.ai" }, { email: "member@pulseworks.com" });
    if (!(await User.findOne({ email: "manager@pulseworks.com" }))) {
      await User.create({
        name: "Admin Manager",
        email: "manager@pulseworks.com",
        password: "Password@123",
        role: "manager",
      });
    }
    if (!(await User.findOne({ email: "member@pulseworks.com" }))) {
      await User.create({
        name: "Sowmya",
        email: "member@pulseworks.com",
        password: "Password@123",
        role: "member",
      });
    }
    console.log("Login ready -> Manager: manager@pulseworks.com | Member: member@pulseworks.com | Password: Password@123");
  } catch (err) {
    console.log("Test user setup skipped:", err.message);
  }
});

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// Winston: log every request
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    logger.info("HTTP request", {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      ms: Date.now() - start,
    });
  });
  next();
});

app.use(sanitize);

app.get("/", (req, res) => {
  res.send("PulseWorks Secure Backend is running");
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use("/api/upload", require("./routes/uploadRoutes"));
app.use("/api/activity", require("./routes/activityRoutes"));
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;
if (require.main === module) {
  server.listen(PORT, () => logger.info(`Server running on port ${PORT}`));
}

module.exports = { app, server };