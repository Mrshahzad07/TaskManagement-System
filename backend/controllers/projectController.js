const db = require("../config/db");

exports.createProject = (req, res) => {
  if (req.user.role !== "manager" && req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Only managers can create projects" });
  }

  const { project_name, description } = req.body;

  const manager_id = req.user.id; // from JWT

  const query =
    "INSERT INTO projects (project_name, description, manager_id) VALUES (?, ?, ?)";

  db.query(query, [project_name, description, manager_id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: "Project creation failed" });
    }

    res.status(201).json({
      message: "Project created successfully",
      projectId: result.insertId,
    });
  });
};

exports.getProjects = (req, res) => {
  const query = "SELECT * FROM projects";

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Failed to fetch projects" });
    }

    res.status(200).json(results);
  });
};

exports.deleteProject = (req, res) => {
  if (req.user.role !== "manager" && req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Only managers and admins can delete projects" });
  }

  const { projectId } = req.params;

  // Delete all tasks in this project first (foreign key constraint)
  db.query("DELETE FROM tasks WHERE project_id = ?", [projectId], (err) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Failed to delete project tasks" });
    }

    db.query(
      "DELETE FROM projects WHERE id = ?",
      [projectId],
      (err, result) => {
        if (err) {
          return res.status(500).json({ message: "Failed to delete project" });
        }
        if (result.affectedRows === 0) {
          return res.status(404).json({ message: "Project not found" });
        }
        res.status(200).json({ message: "Project deleted successfully" });
      },
    );
  });
};
