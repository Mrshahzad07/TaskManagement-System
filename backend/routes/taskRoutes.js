const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  createTask,
  getTasksByProject,
  updateTaskStatus,
  deleteTask,
  updateTask,
  getMyTasks,
} = require("../controllers/taskController");

router.post("/", authMiddleware, createTask);

router.get("/project/:projectId", authMiddleware, getTasksByProject);

router.put("/:taskId/status", authMiddleware, updateTaskStatus);

router.delete("/:taskId", authMiddleware, deleteTask);

router.put("/:taskId", authMiddleware, updateTask);

router.get("/my-tasks", authMiddleware, getMyTasks);

module.exports = router;
