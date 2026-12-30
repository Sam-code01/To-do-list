const mongoose = require("mongoose");
const Task = require("../models/Task");

// Helper: check whether a string is a valid MongoDB ObjectId
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Helper: validate title and description from request body
const validateTaskInput = ({ title, description }) => {
  if (typeof title !== "string" || title.trim().length === 0) {
    return "Task title is required and cannot be empty.";
  }
  if (title.trim().length > 120) {
    return "Task title cannot exceed 120 characters.";
  }
  if (description !== undefined && typeof description !== "string") {
    return "Task description must be text.";
  }
  if (typeof description === "string" && description.trim().length > 1000) {
    return "Task description cannot exceed 1000 characters.";
  }
  return null;
};

// GET /api/tasks - List all tasks (newest first)
const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/:id - Get a single task by ID
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid task ID format." });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks - Create a new task
const createTask = async (req, res, next) => {
  try {
    const body = req.body || {};
    const validationError = validateTaskInput(body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const task = await Task.create({
      title: body.title.trim(),
      description: typeof body.description === "string" ? body.description.trim() : "",
    });

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id - Update task title and description
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid task ID format." });
    }

    const body = req.body || {};
    const validationError = validateTaskInput(body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const updates = {
      title: body.title.trim(),
      description: typeof body.description === "string" ? body.description.trim() : "",
    };

    const task = await Task.findByIdAndUpdate(id, updates, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/tasks/:id/toggle - Toggle task completed status
const toggleTaskCompletion = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid task ID format." });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    task.completed = !task.completed;
    await task.save();

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id - Delete a task
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: "Invalid task ID format." });
    }

    const task = await Task.findByIdAndDelete(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    res.status(200).json({ message: "Task deleted successfully.", id: task._id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  toggleTaskCompletion,
  deleteTask,
};
