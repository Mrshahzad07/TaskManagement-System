const db = require("../config/db");

// CREATE TASK
exports.createTask = (req, res) => {
  const { title, description, priority, project_id, assigned_to, due_date } =
    req.body;

  const query = `
    INSERT INTO tasks 
    (title, description, priority, project_id, assigned_to, due_date) 
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    query,
    [title, description, priority, project_id, assigned_to, due_date],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Task creation failed" });
      }

      res.status(201).json({
        message: "Task created successfully",
        taskId: result.insertId,
      });
    },
  );
};

// GET TASKS BY PROJECT
exports.getTasksByProject = (req, res) => {
  const { projectId } = req.params;

  const query = `
    SELECT 
      tasks.*, 
      users.name AS assigned_user
    FROM tasks
    LEFT JOIN users ON tasks.assigned_to = users.id
    WHERE tasks.project_id = ?
  `;

  db.query(query, [projectId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Failed to fetch tasks" });
    }

    res.status(200).json(results);
  });
};

// UPDATE TASK STATUS
exports.updateTaskStatus = (req, res) => {
  const { taskId } = req.params;
  const { status } = req.body;

  // Allowed status values
  const allowedStatus = ["pending", "in_progress", "completed"];

  if (!allowedStatus.includes(status)) {
    return res.status(400).json({ message: "Invalid status value" });
  }

  const query = "UPDATE tasks SET status = ? WHERE id = ?";

  db.query(query, [status, taskId], (err, result) => {
    if (err) {
      return res.status(500).json({ message: "Failed to update status" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({
      message: "Task status updated successfully",
    });
  });
};

// DELETE TASK
exports.deleteTask = (req, res) => {
  const { taskId } = req.params;

  const query = "DELETE FROM tasks WHERE id = ?";

  db.query(query, [taskId], (err, result) => {
    if (err) {
      return res.status(500).json({ message: "Failed to delete task" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({
      message: "Task deleted successfully",
    });
  });
};

// UPDATE TASK DETAILS
exports.updateTask = (req, res) => {
  const { taskId } = req.params;
  const { title, description, priority, due_date, assigned_to } = req.body;

  const query = `
    UPDATE tasks 
    SET title = ?, description = ?, priority = ?, due_date = ?, assigned_to = ?
    WHERE id = ?
  `;

  db.query(
    query,
    [title, description, priority, due_date, assigned_to, taskId],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Failed to update task" });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Task not found" });
      }

      res.status(200).json({
        message: "Task updated successfully",
      });
    },
  );
};

// GET TASKS FOR LOGGED-IN USER
exports.getMyTasks = (req, res) => {
  const userId = req.user.id;

  const query = `
    SELECT tasks.*, projects.project_name
    FROM tasks
    LEFT JOIN projects ON tasks.project_id = projects.id
    WHERE tasks.assigned_to = ?
  `;

  db.query(query, [userId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Failed to fetch tasks" });
    }

    res.status(200).json(results);
  });
};
