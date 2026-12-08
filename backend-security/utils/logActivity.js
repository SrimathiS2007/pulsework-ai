const Activity = require("../models/Activity");

module.exports = async (userId, action, message) => {
  try {
    await Activity.create({ user: userId, action, message });
  } catch (e) {
    console.error("Activity log failed:", e.message); // never break the main request
  }
};