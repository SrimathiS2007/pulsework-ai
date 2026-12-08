const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 30000,
      family: 4,
    });
    const type = conn.connection.host.includes("mongodb.net") ? "Atlas" : "Local";
    console.log(`MongoDB ${type} Connected Successfully`);
  } catch (error) {
    console.log("MongoDB Connection Failed:", error.message);
  }
};

module.exports = connectDB;