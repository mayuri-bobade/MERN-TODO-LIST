const express = require("express");
const router = express.Router();
const Task = require("../models/Task");

// @route   POST /add
// @desc    Add a new task
router.post("/add", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Task text cannot be empty" });
    }

    const newTask = new Task({ text: text.trim() });
    const savedTask = await newTask.save();

    res.status(201).json(savedTask);
  } catch (err) {
    console.error("Error adding task:", err.message);
    res.status(500).json({ error: "Server error while adding task" });
  }
});

// @route   GET /tasks
// @desc    Get all tasks
router.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (err) {
    console.error("Error fetching tasks:", err.message);
    res.status(500).json({ error: "Server error while fetching tasks" });
  }
});

// @route   DELETE /tasks/:id
// @desc    Delete a task (bonus, not required but nice to have)
router.delete("/tasks/:id", async (req, res) => {
  try {
    const deleted = await Task.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.status(200).json({ message: "Task deleted", id: req.params.id });
  } catch (err) {
    console.error("Error deleting task:", err.message);
    res.status(500).json({ error: "Server error while deleting task" });
  }
});

// @route   PATCH /tasks/:id
// @desc    Toggle task completed status (bonus)
router.patch("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }
    task.completed = !task.completed;
    await task.save();
    res.status(200).json(task);
  } catch (err) {
    console.error("Error updating task:", err.message);
    res.status(500).json({ error: "Server error while updating task" });
  }
});

module.exports = router;
