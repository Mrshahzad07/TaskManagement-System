const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getAllUsers,
  updateUserRole,
  deleteUser,
} = require("../controllers/userController");

router.get("/", authMiddleware, getAllUsers);
router.put("/:userId/role", authMiddleware, updateUserRole);
router.delete("/:userId", authMiddleware, deleteUser);

module.exports = router;
