const db = require("../config/db");

exports.getDashboardStats = (req, res) => {
  const userId = req.user.id;

  const query = `
    SELECT 
      (SELECT COUNT(*) FROM projects) AS total_projects,
      (SELECT COUNT(*) FROM tasks) AS total_tasks,
      (SELECT COUNT(*) FROM tasks WHERE status='pending') AS pending_tasks,
      (SELECT COUNT(*) FROM tasks WHERE status='in_progress') AS in_progress_tasks,
      (SELECT COUNT(*) FROM tasks WHERE status='completed') AS completed_tasks,
      (SELECT COUNT(*) FROM users WHERE role='manager') AS total_managers,
      (SELECT COUNT(*) FROM users WHERE role='member') AS total_members
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Failed to fetch stats" });
    }

    res.status(200).json(results[0]);
  });
};
