const db = require("../config/db");

exports.getAllUsers = (req, res) => {
  const query =
    "SELECT id, name, email, role FROM users WHERE role IN ('member', 'manager')";
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: "Failed to fetch users" });
    res.status(200).json(results);
  });
};

exports.updateUserRole = (req, res) => {
  if (req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Only admins can change user roles" });
  }

  const { userId } = req.params;
  const { role } = req.body;

  if (!["member", "manager"].includes(role)) {
    return res
      .status(400)
      .json({ message: "Role must be 'member' or 'manager'" });
  }

  db.query(
    "UPDATE users SET role = ? WHERE id = ?",
    [role, userId],
    (err, result) => {
      if (err)
        return res.status(500).json({ message: "Failed to update role" });
      if (result.affectedRows === 0)
        return res.status(404).json({ message: "User not found" });
      res.status(200).json({ message: "Role updated successfully" });
    },
  );
};

exports.deleteUser = (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Only admins can delete users" });
  }

  const { userId } = req.params;

  if (parseInt(userId) === req.user.id) {
    return res
      .status(400)
      .json({ message: "You cannot delete your own account" });
  }

  db.query(
    "DELETE FROM users WHERE id = ? AND role != 'admin'",
    [userId],
    (err, result) => {
      if (err)
        return res.status(500).json({ message: "Failed to delete user" });
      if (result.affectedRows === 0)
        return res
          .status(404)
          .json({ message: "User not found or cannot be deleted" });
      res.status(200).json({ message: "User deleted successfully" });
    },
  );
};
