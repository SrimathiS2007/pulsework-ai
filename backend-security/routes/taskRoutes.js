const express = require("express");
const mongoose = require("mongoose");
const OpenAI = require("openai");
const Task = require("../models/Task");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

// Activity logging is optional: if the helper is missing, tasks still work
let logActivity = async () => {};
try {
  logActivity = require("../utils/logActivity");
} catch (e) {}

const log = async (userId, action, message) => {
  try {
    await logActivity(userId, action, message);
  } catch (e) {}
};

const router = express.Router();

router.use(protect);

const PRIORITIES = ["low", "medium", "high"];

const cleanDate = (v) => {
  if (!v || typeof v !== "string") return null;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

const isManager = (user) => user.role === "manager";

const canAccess = (task, user) =>
  isManager(user) || task.user.toString() === user._id.toString();

// AI: write a task description from the title
router.post("/ai-description", async (req, res) => {
  const title = String(req.body.title || "").trim().slice(0, 200);
  if (!title) return res.status(400).json({ message: "Enter a title first" });

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const result = await client.responses.create({
      model: "gpt-6-astra",
      input: `Write a 2-sentence plain-text task description for: ${title}`,
    });
    res.json({ description: (result.output_text || "").trim() });
  } catch (err) {
    console.error("AI error:", err.message);
    res.status(500).json({ message: "AI is unavailable right now" });
  }
});

// Manager only: list every non-manager account, so tasks can be assigned
router.get("/members", async (req, res) => {
  if (!isManager(req.user)) {
    return res.status(403).json({ message: "Access denied: managers only" });
  }
  try {
    const members = await User.find({ role: { $ne: "manager" } })
      .select("name email")
      .sort({ name: 1 });
    res.json(members);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// Manager sees all tasks, member sees only their own
router.get("/", async (req, res) => {
  try {
    const filter = isManager(req.user) ? {} : { user: req.user._id };
    const tasks = await Task.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// Create: a member creates for self, a manager can pick a member
router.post("/", async (req, res) => {
  try {
    const { title, description, image, priority, dueDate, assignee, assignedTo } = req.body;

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }

    let owner = req.user;
    if (isManager(req.user) && typeof assignedTo === "string" && assignedTo) {
      if (!mongoose.isValidObjectId(assignedTo)) {
        return res.status(400).json({ message: "Invalid member" });
      }
      const member = await User.findById(assignedTo);
      if (!member) return res.status(404).json({ message: "Member not found" });
      owner = member;
    }

    const task = await Task.create({
      title,
      description: typeof description === "string" ? description : "",
      image: typeof image === "string" ? image : "",
      priority: PRIORITIES.includes(priority) ? priority : "medium",
      dueDate: cleanDate(dueDate),
      assignee: typeof assignee === "string" && assignee ? assignee : owner.name,
      user: owner._id,
    });

    const forOther = owner._id.toString() !== req.user._id.toString();
    await log(
      req.user._id,
      "task_created",
      forOther
        ? `Created task "${task.title}" for ${owner.name}`
        : `Created task "${task.title}"`
    );

    const saved = await task.populate("user", "name email");
    res.status(201).json(saved);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// Edit: owner or manager
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task id" });
    }
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (!canAccess(task, req.user)) {
      return res.status(403).json({ message: "Access denied: not your task" });
    }

    const { title, description, image, completed, priority, dueDate, assignee } = req.body;
    if (typeof title === "string" && title.trim()) task.title = title;
    if (typeof description === "string") task.description = description;
    if (typeof image === "string") task.image = image;
    if (typeof completed === "boolean") task.completed = completed;
    if (PRIORITIES.includes(priority)) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = cleanDate(dueDate);
    if (typeof assignee === "string") task.assignee = assignee;

    await task.save();
    await log(
      req.user._id,
      "task_updated",
      `${typeof completed === "boolean" && task.completed ? "Completed" : "Updated"} task "${task.title}"`
    );

    const saved = await task.populate("user", "name email");
    res.json(saved);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// Delete: owner or manager
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task id" });
    }
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (!canAccess(task, req.user)) {
      return res.status(403).json({ message: "Access denied: not your task" });
    }

    await log(req.user._id, "task_deleted", `Deleted task "${task.title}"`);
    await task.deleteOne();
    res.json({ message: "Deleted" });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;