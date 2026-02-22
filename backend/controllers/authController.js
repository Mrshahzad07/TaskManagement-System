const db = require("../config/db");
const bcrypt = require("bcrypt");

const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    //check if user already exists
    const checkUserQuery = "SELECT * FROM users WHERE email = ?";
    db.query(checkUserQuery, [email], async (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Internal server error" });
      }
      if (result.length > 0) {
        return res.status(400).json({ message: "User already exists" });
      }

      //hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      //create user
      const createUserQuery =
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";
      db.query(
        createUserQuery,
        [name, email, hashedPassword, role || "member"],
        (err, result) => {
          if (err) {
            return res.status(500).json({ message: "Internal server error" });
          }
          return res
            .status(201)
            .json({ message: "User registered successfully" });
        },
      );
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.login = (req, res) => {
  try {
    const { email, password } = req.body;

    const query = "SELECT * FROM users WHERE email = ?";

    db.query(query, [email], async (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Database error" });
      }

      if (result.length === 0) {
        return res.status(400).json({ message: "User not found" });
      }

      const user = result[0];

      // Compare password
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1d" },
      );

      res.status(200).json({
        message: "Login successful",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
