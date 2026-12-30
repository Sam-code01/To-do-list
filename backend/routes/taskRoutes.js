const express = require("express");
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  toggleTaskCompletion,
  deleteTask,
} = require("../controllers/taskController");

const router = express.Router();

router.get("/", getTasks);
router.post("/", createTask);
router.get("/:id", getTaskById);
router.put("/:id", updateTask);
router.patch("/:id/toggle", toggleTaskCompletion);
router.delete("/:id", deleteTask);

module.exports = router;
