
const router = require("express").Router();
const Task = require("../models/Task");
const { protect } = require("../middleware/authMiddleware");

// GET: Managers see all tasks; members see their own and assigned tasks
router.get("/", protect, async (req, res) => {
  try {
    const filter =
      req.user.role === "manager"
        ? {}
        : {
            $or: [
              { user: req.user._id },
              { assignedTo: req.user._id }
            ]
          };

    const tasks = await Task.find(filter)
      .populate("user", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Create task
router.post("/", protect, async (req, res) => {
  try {
    const {
      title,
      description,
      dueDate,
      priority,
      status,
      assignedTo,
      image
    } = req.body;

    const taskStatus = status || "Pending";

    const task = await Task.create({
      title,
      description,
      dueDate,
      priority,
      status: taskStatus,
      completed: taskStatus === "Completed",
      image: image || "",
      assignedTo:
        req.user.role === "manager" ? assignedTo || null : null,
      user: req.user._id
    });

    const populatedTask = await Task.findById(task._id)
      .populate("user", "name email")
      .populate("assignedTo", "name email");

    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT: Update task
router.put("/:id", protect, async (req, res) => {
  try {
    const filter =
      req.user.role === "manager"
        ? { _id: req.params.id }
        : {
            _id: req.params.id,
            $or: [
              { user: req.user._id },
              { assignedTo: req.user._id }
            ]
          };

    const allowed = {};

    [
      "title",
      "description",
      "dueDate",
      "priority",
      "status",
      "image"
    ].forEach((key) => {
      if (req.body[key] !== undefined) {
        allowed[key] = req.body[key];
      }
    });

    // Support the existing Complete button
    if (req.body.completed !== undefined) {
      allowed.completed = Boolean(req.body.completed);
      allowed.status = allowed.completed ? "Completed" : "Pending";
    }

    // Keep status and completed in sync
    if (allowed.status !== undefined) {
      allowed.completed = allowed.status === "Completed";
    }

    const task = await Task.findOneAndUpdate(filter, allowed, {
      new: true,
      runValidators: true
    })
      .populate("user", "name email")
      .populate("assignedTo", "name email");

    if (!task) {
      return res.status(404).json({
        message: "Task not found or access denied"
      });
    }

    res.json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE: Managers can delete any task; members can delete their own
router.delete("/:id", protect, async (req, res) => {
  try {
    const filter =
      req.user.role === "manager"
        ? { _id: req.params.id }
        : { _id: req.params.id, user: req.user._id };

    const task = await Task.findOneAndDelete(filter);

    if (!task) {
      return res.status(404).json({
        message: "Task not found or access denied"
      });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
