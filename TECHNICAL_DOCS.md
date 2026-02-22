# TaskFlow — Technical Documentation

This document explains every file, every concept, and every line of code in the TaskFlow project. Use it to understand and explain the entire codebase.

---

## Table of Contents

1. [Tech Stack & Why Each Tool](#1-tech-stack--why-each-tool)
2. [Project Architecture](#2-project-architecture)
3. [Database Schema](#3-database-schema)
4. [Backend — File by File](#4-backend--file-by-file)
5. [Frontend — File by File](#5-frontend--file-by-file)
6. [How Authentication Works (Full Flow)](#6-how-authentication-works-full-flow)
7. [How Role-Based Access Works](#7-how-role-based-access-works)
8. [How Theming Works (Dark/Light Mode)](#8-how-theming-works-darklight-mode)
9. [API Endpoints Reference](#9-api-endpoints-reference)
10. [Key React Concepts Used](#10-key-react-concepts-used)

---

## 1. Tech Stack & Why Each Tool

### Frontend

| Technology           | Version | Why We Use It                                                                                                                  |
| -------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **React.js**         | 19.2    | Component-based UI library. Lets us build reusable pieces (buttons, cards, modals) and combine them into full pages.           |
| **Vite**             | 7.3     | Build tool and dev server. Much faster than Create React App — instant hot reload during development.                          |
| **React Router DOM** | 7.13    | Client-side routing. Lets us navigate between pages (Login → Dashboard → Projects) without full page reloads.                  |
| **Axios**            | 1.13    | HTTP client for making API requests to our backend. Cleaner than `fetch()` — supports interceptors and automatic JSON parsing. |
| **React Hot Toast**  | 2.6     | Toast notification library. Shows success/error messages like "Task created!" as non-intrusive popups.                         |
| **React Icons**      | 5.5     | Icon library with 40,000+ icons. We use the `Hi` (Heroicons) set for consistent, clean icons across the app.                   |
| **Vanilla CSS**      | —       | Custom styling with CSS Variables for theming. No frameworks like Tailwind — gives full control over every pixel.              |

### Backend

| Technology             | Version | Why We Use It                                                                                                                           |
| ---------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Node.js**            | —       | JavaScript runtime. Lets us write both frontend and backend in the same language (JavaScript).                                          |
| **Express.js**         | 5.2     | Web framework for Node.js. Handles HTTP requests, routing, and middleware. The most popular Node.js framework.                          |
| **MySQL**              | —       | Relational database. Stores users, projects, and tasks in structured tables with relationships between them.                            |
| **mysql2**             | 3.17    | MySQL driver for Node.js. Connects Express to our MySQL database and runs SQL queries.                                                  |
| **bcrypt**             | 6.0     | Password hashing library. Converts plain text passwords into secure, irreversible hashes before storing in the database.                |
| **jsonwebtoken (JWT)** | 9.0     | Token-based authentication. After login, the server gives the client a signed token that proves their identity on every future request. |
| **dotenv**             | 17.3    | Loads environment variables from a `.env` file. Keeps sensitive data (DB password, JWT secret) out of our code.                         |
| **nodemon**            | 3.1     | Dev tool that auto-restarts the server whenever we save a file. Only used during development.                                           |
| **cors**               | 2.8     | Cross-Origin Resource Sharing middleware. Allows our React frontend (port 5173) to talk to our Express backend (port 5000).             |

---

## 2. Project Architecture

```
task-management-system/
│
├── backend/                    ← Express.js REST API
│   ├── config/
│   │   └── db.js               ← MySQL connection setup
│   ├── controllers/            ← Business logic for each feature
│   │   ├── authController.js   ← Register & Login logic
│   │   ├── dashboardController.js ← Dashboard stats query
│   │   ├── projectController.js   ← Create & list projects
│   │   ├── taskController.js      ← Full CRUD for tasks
│   │   └── userController.js      ← Admin user management
│   ├── middleware/
│   │   └── authMiddleware.js   ← JWT verification (protects routes)
│   ├── routes/                 ← URL → Controller mapping
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── taskRoutes.js
│   │   └── userRoutes.js
│   ├── .env                    ← Environment variables (secrets)
│   ├── server.js               ← Express app entry point
│   └── package.json
│
├── src/                        ← React.js Frontend
│   ├── components/             ← Reusable UI building blocks
│   │   ├── EmptyState.jsx      ← "No items" placeholder
│   │   ├── Layout.jsx          ← Sidebar + main content wrapper
│   │   ├── Modal.jsx           ← Popup dialog component
│   │   ├── ProtectedRoute.jsx  ← Auth guard for routes
│   │   ├── Sidebar.jsx         ← Navigation sidebar
│   │   ├── StatCard.jsx        ← Dashboard stat display
│   │   ├── ThemeToggleButton.jsx ← Dark/Light mode switch
│   │   └── UserCard.jsx        ← User profile card (admin)
│   ├── context/                ← Global state management
│   │   ├── AuthContext.jsx     ← Login state, user data, token
│   │   └── ThemeContext.jsx    ← Dark/light mode state
│   ├── pages/                  ← Full page components
│   │   ├── Dashboard.jsx       ← Stats, team overview, charts
│   │   ├── Login.jsx           ← Login form
│   │   ├── MyTasks.jsx         ← Tasks assigned to current user
│   │   ├── Projects.jsx        ← Project list + create modal
│   │   ├── Register.jsx        ← Registration form
│   │   └── Tasks.jsx           ← Task list for a project (CRUD)
│   ├── services/
│   │   └── api.js              ← Axios instance with interceptors
│   ├── App.jsx                 ← Root component (routes + providers)
│   ├── index.css               ← All CSS styles + theme variables
│   └── main.jsx                ← React DOM render entry point
│
├── index.html                  ← HTML shell that loads React
├── vite.config.js              ← Vite build configuration
└── package.json                ← Frontend dependencies
```

### How Data Flows

```
User clicks button → React Component → api.js (Axios) → HTTP Request
    → Express Router → authMiddleware (JWT check) → Controller → MySQL
    → Response JSON → Axios → Component updates state → UI re-renders
```

---

## 3. Database Schema

The project uses 3 MySQL tables:

### `users` table

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,       -- bcrypt hashed, never plain text
  role ENUM('admin', 'manager', 'member') DEFAULT 'member',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### `projects` table

```sql
CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_name VARCHAR(200) NOT NULL,
  description TEXT,
  manager_id INT,                       -- FK → users.id (who created it)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (manager_id) REFERENCES users(id)
);
```

### `tasks` table

```sql
CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
  priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
  project_id INT,                       -- FK → projects.id
  assigned_to INT,                      -- FK → users.id
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id),
  FOREIGN KEY (assigned_to) REFERENCES users(id)
);
```

### Relationships

```
users (1) ──→ (many) projects     (a manager creates multiple projects)
users (1) ──→ (many) tasks        (a user is assigned multiple tasks)
projects (1) ──→ (many) tasks     (a project contains multiple tasks)
```

---

## 4. Backend — File by File

### 4.1 `server.js` — Application Entry Point

This is the first file that runs when you start the backend with `npm run dev`.

```javascript
const express = require("express"); // Import Express framework
const cors = require("cors"); // Import CORS middleware
require("dotenv").config(); // Load .env variables into process.env
require("./config/db.js"); // Execute db.js to establish MySQL connection

// Import all route files
const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express(); // Create Express application instance

app.use(cors()); // Allow requests from any origin (React frontend)
app.use(express.json()); // Parse incoming JSON request bodies

// Mount routes — each route group gets a URL prefix
app.use("/api/auth", authRoutes); // /api/auth/login, /api/auth/register
app.use("/api/projects", projectRoutes); // /api/projects
app.use("/api/tasks", taskRoutes); // /api/tasks, /api/tasks/:id
app.use("/api/dashboard", dashboardRoutes); // /api/dashboard
app.use("/api/users", userRoutes); // /api/users, /api/users/:id/role

// Health check route
app.get("/", (req, res) => {
  res.send("Backend running successfully");
});

const PORT = 5000;
app.listen(PORT, () => {
  // Start the server
  console.log(`Server is running on port ${PORT}`);
});
```

**Key concepts:**

- `app.use(cors())` — Without this, the browser blocks requests from localhost:5173 (React) to localhost:5000 (Express) due to the Same-Origin Policy.
- `app.use(express.json())` — Express doesn't parse JSON bodies by default. This middleware reads the request body and makes it available as `req.body`.
- Route mounting — `app.use("/api/auth", authRoutes)` means all routes defined in `authRoutes.js` will be prefixed with `/api/auth`.

---

### 4.2 `config/db.js` — Database Connection

```javascript
const mysql = require("mysql2"); // Import MySQL driver

const db = mysql.createConnection({
  // Create a connection object
  host: "localhost", // Database server address
  user: "root", // MySQL username
  password: "root", // MySQL password
  database: "task_manager_db", // Which database to use
});

db.connect((err) => {
  // Actually connect to MySQL
  if (err) {
    console.log("Database connection error: ", err);
  } else {
    console.log("Database connected successfully");
  }
});

module.exports = db; // Export so other files can use it
```

**Key concepts:**

- `mysql.createConnection()` — Creates a single connection to MySQL. For production, you'd use `mysql.createPool()` for connection pooling.
- `module.exports = db` — This is CommonJS module syntax. When another file does `require("./config/db")`, they get this `db` object.

---

### 4.3 `middleware/authMiddleware.js` — JWT Verification

This runs BEFORE every protected route. It checks if the request has a valid JWT token.

```javascript
const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  // Express middleware signature: (req, res, next)
  const authHeader = req.headers.authorization; // Get "Authorization" header

  // Check if header exists and starts with "Bearer "
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Access denied. No token provided." });
  }

  const token = authHeader.split(" ")[1]; // Extract token from "Bearer <token>"

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // Verify + decode token
    // After this line, req.user = { id: 1, role: "admin", iat: ..., exp: ... }
    next(); // Token is valid — proceed to the controller
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token." });
  }
};
```

**Key concepts:**

- **Middleware pattern** — Express middleware has access to `req`, `res`, and `next`. Calling `next()` passes control to the next middleware/controller. NOT calling `next()` stops the request.
- **Bearer token format** — The standard format is `Authorization: Bearer eyJhbGciOiJIUzI1NiIs...`. We split by space to get just the token part.
- `jwt.verify()` — This does two things: (1) checks the token hasn't been tampered with, (2) checks it hasn't expired. If either fails, it throws an error.
- `req.user = ...` — We attach the decoded user info to the request object so controllers can access `req.user.id` and `req.user.role`.

---

### 4.4 `controllers/authController.js` — Register & Login

#### `register` function

```javascript
exports.register = async (req, res) => {
  const { name, email, password, role } = req.body; // Destructure from request body

  // Step 1: Check if email already exists
  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, result) => {
      if (result.length > 0) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Step 2: Hash the password (salt rounds = 10)
      const hashedPassword = await bcrypt.hash(password, 10);
      // "password123" → "$2b$10$N9qo8uLOickgx2ZMRZoMye..."

      // Step 3: Insert into database
      db.query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [name, email, hashedPassword, role || "member"], // Default role: member
        (err, result) => {
          res.status(201).json({ message: "User registered successfully" });
        },
      );
    },
  );
};
```

#### `login` function

```javascript
exports.login = (req, res) => {
  const { email, password } = req.body;

  // Step 1: Find user by email
  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, result) => {
      if (result.length === 0) {
        return res.status(400).json({ message: "User not found" });
      }

      const user = result[0];

      // Step 2: Compare input password with stored hash
      const isMatch = await bcrypt.compare(password, user.password);
      // bcrypt.compare("password123", "$2b$10$N9qo8u...") → true or false

      if (!isMatch) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      // Step 3: Generate JWT token
      const token = jwt.sign(
        { id: user.id, role: user.role }, // Payload: data to encode in the token
        process.env.JWT_SECRET, // Secret key used to sign the token
        { expiresIn: "1d" }, // Token expires in 1 day
      );

      // Step 4: Send token and user info to client
      res.status(200).json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    },
  );
};
```

**Key concepts:**

- `bcrypt.hash(password, 10)` — The `10` is the salt rounds. Higher = slower + more secure. 10 is the standard.
- `bcrypt.compare()` — You can't "decrypt" a hash. Instead, bcrypt hashes the input again and compares the results.
- `jwt.sign()` — Creates a token like `eyJhbGciOiJIUzI1NiIs.eyJpZCI6MSwicm9sZSI6Im.SflKxwRJSMeKKF2QT4fwp`. It has 3 parts: header.payload.signature.
- **Parameterized queries** `?` — Using `?` instead of string concatenation prevents SQL injection attacks.

---

### 4.5 `controllers/projectController.js` — Projects CRUD

```javascript
exports.createProject = (req, res) => {
  // Only managers and admins can create projects
  if (req.user.role !== "manager" && req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Only managers can create projects" });
  }

  const { project_name, description } = req.body;
  const manager_id = req.user.id; // From JWT — the logged-in user's ID

  db.query(
    "INSERT INTO projects (project_name, description, manager_id) VALUES (?, ?, ?)",
    [project_name, description, manager_id],
    (err, result) => {
      res
        .status(201)
        .json({ message: "Project created", projectId: result.insertId });
    },
  );
};

exports.getProjects = (req, res) => {
  db.query("SELECT * FROM projects", (err, results) => {
    res.status(200).json(results); // Returns array of all projects
  });
};
```

---

### 4.6 `controllers/taskController.js` — Tasks CRUD

This is the largest controller with 6 functions:

| Function            | SQL Operation                                         | Description                                                                       |
| ------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------- |
| `createTask`        | `INSERT INTO tasks`                                   | Creates a new task with title, description, priority, project, assignee, due date |
| `getTasksByProject` | `SELECT tasks.*, users.name ... LEFT JOIN`            | Gets all tasks for a project with assigned user's name via JOIN                   |
| `updateTaskStatus`  | `UPDATE tasks SET status = ?`                         | Changes status to pending/in_progress/completed with validation                   |
| `deleteTask`        | `DELETE FROM tasks WHERE id = ?`                      | Removes a task. Checks `affectedRows` to verify it existed.                       |
| `updateTask`        | `UPDATE tasks SET title = ?, description = ?...`      | Updates all task fields (edit task)                                               |
| `getMyTasks`        | `SELECT tasks.*, projects.project_name ... LEFT JOIN` | Gets tasks assigned to the logged-in user with project name via JOIN              |

**Key SQL concept — LEFT JOIN:**

```sql
SELECT tasks.*, users.name AS assigned_user
FROM tasks
LEFT JOIN users ON tasks.assigned_to = users.id
WHERE tasks.project_id = ?
```

- `LEFT JOIN` means: get all tasks, and for each task, also get the user's name IF a user is assigned. If `assigned_to` is NULL, the task still appears (with `assigned_user = null`).
- `AS assigned_user` — renames the column in the result so React can access it as `task.assigned_user`.

---

### 4.7 `controllers/userController.js` — Admin User Management

```javascript
exports.getAllUsers = (req, res) => {
  // Only returns members and managers (not admins — for security)
  db.query("SELECT id, name, email, role FROM users WHERE role IN ('member', 'manager')", ...);
};

exports.updateUserRole = (req, res) => {
  if (req.user.role !== "admin") return res.status(403)...  // Admin only
  // Validates role is "member" or "manager" (can't make someone admin)
  db.query("UPDATE users SET role = ? WHERE id = ?", [role, userId], ...);
};

exports.deleteUser = (req, res) => {
  if (req.user.role !== "admin") return res.status(403)...  // Admin only
  if (parseInt(userId) === req.user.id) return res.status(400)... // Can't delete yourself
  // WHERE role != 'admin' prevents deleting other admins
  db.query("DELETE FROM users WHERE id = ? AND role != 'admin'", [userId], ...);
};
```

---

### 4.8 Routes — URL Mapping

Routes connect URLs to controller functions. Think of them as a phone directory.

```javascript
// authRoutes.js — No middleware (login/register are public)
router.post("/register", register); // POST /api/auth/register
router.post("/login", login); // POST /api/auth/login

// taskRoutes.js — All protected with authMiddleware
router.post("/", authMiddleware, createTask); // POST /api/tasks
router.get("/project/:projectId", authMiddleware, getTasksByProject); // GET /api/tasks/project/5
router.put("/:taskId/status", authMiddleware, updateTaskStatus); // PUT /api/tasks/3/status
router.delete("/:taskId", authMiddleware, deleteTask); // DELETE /api/tasks/3
router.put("/:taskId", authMiddleware, updateTask); // PUT /api/tasks/3
router.get("/my-tasks", authMiddleware, getMyTasks); // GET /api/tasks/my-tasks
```

**Key concept:**

- `:projectId` and `:taskId` are **URL parameters**. When someone requests `/api/tasks/project/5`, Express sets `req.params.projectId = "5"`.
- `authMiddleware` runs BEFORE the controller function. If the token is invalid, the controller never executes.

---

## 5. Frontend — File by File

### 5.1 `main.jsx` — React Entry Point

```javascript
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

This is the first JavaScript file that runs. It finds the `<div id="root">` in `index.html` and renders our entire React app inside it.

---

### 5.2 `App.jsx` — Root Component

```javascript
function App() {
  return (
    <ThemeProvider>
      {" "}
      {/* Wraps everything — provides theme state */}
      <AuthProvider>
        {" "}
        {/* Wraps everything — provides auth state */}
        <BrowserRouter>
          {" "}
          {/* Enables client-side routing */}
          <Toaster /> {/* Renders toast notifications */}
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected group — requires login */}
            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:projectId/tasks" element={<Tasks />} />
              <Route path="/my-tasks" element={<MyTasks />} />
            </Route>

            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
```

**Key concepts:**

- **Provider pattern** — `ThemeProvider` and `AuthProvider` wrap the entire app so any component can access theme/auth data without passing props through every level.
- **Nested routes** — The `<Layout />` route wraps Dashboard, Projects, Tasks, and MyTasks. This means they all share the same sidebar + main content layout.
- `path="*"` — Catch-all route. Any URL not matching the above routes redirects to login.

---

### 5.3 `services/api.js` — Axios Instance

```javascript
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api", // All requests start with this URL
});

// REQUEST interceptor — runs before every API call
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; // Attach JWT to every request
  }
  return config;
});

// RESPONSE interceptor — runs after every API response
api.interceptors.response.use(
  (response) => response, // Success — pass through
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token"); // Token expired → auto-logout
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;
```

**Key concepts:**

- **Interceptors** — Axios interceptors are like middleware for HTTP requests. The request interceptor automatically adds the JWT token to every API call so we don't have to do it manually in every component.
- **Auto-logout on 401** — If the server returns 401 (unauthorized), the token has expired. We clear localStorage and redirect to login.

---

### 5.4 `context/AuthContext.jsx` — Authentication State

```javascript
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    setToken(res.data.token);
    setUser(res.data.user);
    localStorage.setItem("token", res.data.token); // Persist across page refreshes
    localStorage.setItem("user", JSON.stringify(res.data.user));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

**Key concepts:**

- **React Context** — Lets us share state (token, user) across the entire app without passing props. Any component can call `useAuth()` to get/set auth state.
- **localStorage** — Browser storage that persists even after closing the tab. We store the JWT token here so users stay logged in across page refreshes.
- **Custom hook** `useAuth()` — A shortcut for `useContext(AuthContext)`. Cleaner to write in components.

---

### 5.5 `context/ThemeContext.jsx` — Theme State

```javascript
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme); // Sets <html data-theme="light">
    localStorage.setItem("theme", theme); // Remember preference
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
```

**How it works:** Setting `data-theme="light"` on `<html>` activates the `[data-theme="light"]` CSS selector in `index.css`, which overrides all CSS variables with light theme colors. Every element using `var(--bg-primary)` etc. automatically updates.

---

### 5.6 Components — Reusable UI Pieces

#### `ProtectedRoute.jsx`

```javascript
export default function ProtectedRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />; // No token → redirect to login
  return children; // Has token → render the protected content
}
```

This is a **route guard**. It wraps protected routes in `App.jsx` so unauthenticated users can't access Dashboard, Projects, etc.

#### `Layout.jsx`

```javascript
export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false); // Mobile sidebar state

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="main-content">
        <div className="mobile-header">
          {" "}
          {/* Only visible on mobile (≤768px) */}
          <button onClick={() => setSidebarOpen(true)}>☰</button>
          <span>TaskFlow</span>
        </div>
        <Outlet /> {/* Renders the matched child route */}
      </main>
    </div>
  );
}
```

- `<Outlet />` is a React Router component that renders whatever child route matched (Dashboard, Projects, Tasks, or MyTasks).

#### `Sidebar.jsx`

Contains navigation links (`NavLink`), theme toggle button, user info, and logout button. `NavLink` automatically adds the `active` class to the link matching the current URL.

#### `Modal.jsx`

```javascript
export default function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null; // Don't render anything when closed
  return (
    <div className="modal-overlay" onClick={onClose}>
      {" "}
      {/* Click outside → close */}
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {" "}
        {/* Prevent closing when clicking inside */}
        <h2>{title}</h2>
        {children} {/* Whatever content is passed between <Modal>...</Modal> */}
      </div>
    </div>
  );
}
```

- `e.stopPropagation()` — Without this, clicking inside the modal would bubble up to the overlay and close it.

#### `StatCard.jsx`, `UserCard.jsx`, `EmptyState.jsx`, `ThemeToggleButton.jsx`

Simple presentational components that accept props and render UI. They have no internal logic — they just display data passed to them.

---

### 5.7 Pages — Full Screen Views

#### `Dashboard.jsx`

1. Fetches stats from `GET /api/dashboard` (total projects, tasks by status, user counts)
2. Fetches users from `GET /api/users` (for admin's team overview)
3. Renders `StatCard` components for each metric
4. If admin: shows `UserCard` components with role-change dropdown and delete button
5. Shows a task distribution bar (pending/in_progress/completed) with percentages

#### `Projects.jsx`

1. Fetches projects from `GET /api/projects`
2. Renders project cards in a grid — clicking a card navigates to `/projects/:id/tasks`
3. "New Project" button opens a `Modal` with a form
4. Form submits to `POST /api/projects`

#### `Tasks.jsx`

The most complex page — full CRUD:

1. Fetches tasks from `GET /api/tasks/project/:projectId`
2. Fetches users from `GET /api/users` (for the assign-to dropdown)
3. Create: Modal form → `POST /api/tasks`
4. Edit: Modal form (pre-filled) → `PUT /api/tasks/:id`
5. Delete: Confirm dialog → `DELETE /api/tasks/:id`
6. Status change: Dropdown → `PUT /api/tasks/:id/status`

#### `MyTasks.jsx`

1. Fetches tasks from `GET /api/tasks/my-tasks`
2. Filter buttons: All / Pending / In Progress / Completed
3. Status change dropdown on each task

#### `Login.jsx` and `Register.jsx`

Form pages that call `auth.login()` or `auth.register()` from AuthContext. On success, navigate to Dashboard or Login respectively.

---

## 6. How Authentication Works (Full Flow)

```
1. User fills login form → clicks "Sign In"
2. Login.jsx calls auth.login(email, password)
3. AuthContext.login() calls api.post("/auth/login", { email, password })
4. api.js sends POST to http://localhost:5000/api/auth/login
5. Express matches route → authRoutes.js → authController.login()
6. Controller queries MySQL: SELECT * FROM users WHERE email = ?
7. Found → bcrypt.compare(inputPassword, storedHash)
8. Match → jwt.sign({ id, role }, secret, { expiresIn: "1d" })
9. Response: { token: "eyJ...", user: { id, name, email, role } }
10. AuthContext saves token + user to state and localStorage
11. React re-renders → ProtectedRoute sees token exists → allows access
12. Every future API call: api.js interceptor adds "Authorization: Bearer eyJ..."
13. Every protected route: authMiddleware verifies token → attaches req.user
14. Token expires after 1 day → 401 response → auto-logout via interceptor
```

---

## 7. How Role-Based Access Works

| Feature                  | Admin | Manager | Member |
| ------------------------ | :---: | :-----: | :----: |
| View Dashboard           |  ✅   |   ✅    |   ✅   |
| View Projects            |  ✅   |   ✅    |   ✅   |
| Create Projects          |  ✅   |   ✅    |   ❌   |
| Create/Edit/Delete Tasks |  ✅   |   ✅    |   ❌   |
| Change Task Status       |  ✅   |   ✅    |   ✅   |
| View Team Members        |  ✅   |   ✅    |   ❌   |
| Change User Roles        |  ✅   |   ❌    |   ❌   |
| Delete Users             |  ✅   |   ❌    |   ❌   |
| View "My Tasks" page     |  ❌   |   ❌    |   ✅   |

**Where it's enforced:**

- **Backend**: Controllers check `req.user.role` before performing sensitive operations
- **Frontend**: Components conditionally render UI elements based on `user.role` from AuthContext _(Note: frontend checks are for UX only — backend checks are the real security)_

---

## 8. How Theming Works (Dark/Light Mode)

### CSS Variables approach:

```css
/* Default (dark) theme */
:root {
  --bg-primary: #0f1117;
  --text-primary: #e8eaf0;
}

/* Light theme overrides — activated by data-theme="light" on <html> */
[data-theme="light"] {
  --bg-primary: #f0f2f5;
  --text-primary: #2d3436;
}

/* Components use variables — automatically switch */
body {
  background: var(--bg-primary);
  color: var(--text-primary);
}
```

### Flow:

1. `ThemeContext` reads saved theme from localStorage (default: "dark")
2. Sets `document.documentElement.setAttribute("data-theme", theme)` on `<html>`
3. CSS `[data-theme="light"]` selector overrides all color variables
4. Every element using `var(--bg-primary)` etc. instantly updates
5. Toggle button calls `toggleTheme()` → switches between "dark" and "light"
6. Preference saved to localStorage → persists across sessions

---

## 9. API Endpoints Reference

### Authentication (public — no token needed)

| Method | Endpoint             | Body                              | Response          |
| ------ | -------------------- | --------------------------------- | ----------------- |
| POST   | `/api/auth/register` | `{ name, email, password, role }` | `{ message }`     |
| POST   | `/api/auth/login`    | `{ email, password }`             | `{ token, user }` |

### Dashboard (protected)

| Method | Endpoint         | Response                                                                                                            |
| ------ | ---------------- | ------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/dashboard` | `{ total_projects, total_tasks, pending_tasks, in_progress_tasks, completed_tasks, total_managers, total_members }` |

### Projects (protected)

| Method | Endpoint        | Body                            | Response                                                        |
| ------ | --------------- | ------------------------------- | --------------------------------------------------------------- |
| GET    | `/api/projects` | —                               | `[ { id, project_name, description, manager_id, created_at } ]` |
| POST   | `/api/projects` | `{ project_name, description }` | `{ message, projectId }`                                        |

### Tasks (protected)

| Method | Endpoint                        | Body                                                                  | Response                         |
| ------ | ------------------------------- | --------------------------------------------------------------------- | -------------------------------- |
| POST   | `/api/tasks`                    | `{ title, description, priority, project_id, assigned_to, due_date }` | `{ message, taskId }`            |
| GET    | `/api/tasks/project/:projectId` | —                                                                     | `[ { ...task, assigned_user } ]` |
| PUT    | `/api/tasks/:taskId`            | `{ title, description, priority, due_date, assigned_to }`             | `{ message }`                    |
| PUT    | `/api/tasks/:taskId/status`     | `{ status }`                                                          | `{ message }`                    |
| DELETE | `/api/tasks/:taskId`            | —                                                                     | `{ message }`                    |
| GET    | `/api/tasks/my-tasks`           | —                                                                     | `[ { ...task, project_name } ]`  |

### Users (protected)

| Method | Endpoint                  | Body       | Response                        |
| ------ | ------------------------- | ---------- | ------------------------------- |
| GET    | `/api/users`              | —          | `[ { id, name, email, role } ]` |
| PUT    | `/api/users/:userId/role` | `{ role }` | `{ message }`                   |
| DELETE | `/api/users/:userId`      | —          | `{ message }`                   |

---

## 10. Key React Concepts Used

### useState

```javascript
const [tasks, setTasks] = useState([]);
// tasks = current value, setTasks = function to update it
// When setTasks is called, React re-renders the component
```

### useEffect

```javascript
useEffect(() => {
  fetchTasks(); // Runs after the component first renders
}, []); // Empty array = run only once (on mount)
```

### useContext (via custom hooks)

```javascript
const { user, token, login, logout } = useAuth();
// Accesses values from AuthContext without prop drilling
```

### useNavigate

```javascript
const navigate = useNavigate();
navigate("/dashboard"); // Programmatic navigation (no link needed)
```

### useParams

```javascript
const { projectId } = useParams();
// If URL is /projects/5/tasks, projectId = "5"
```

### Conditional Rendering

```javascript
{
  user?.role === "admin" && <AdminControls />;
}
// Only renders AdminControls if the user is an admin
```

### Array.map() for Lists

```javascript
{
  tasks.map((task) => (
    <TaskItem key={task.id} task={task} /> // key helps React track which items changed
  ));
}
```

### Controlled Forms

```javascript
<input value={email} onChange={(e) => setEmail(e.target.value)} />
// React controls the input value. Every keystroke updates state → re-renders with new value.
```

---

## HTTP Status Codes Used

| Code | Meaning      | When We Use It                                                 |
| ---- | ------------ | -------------------------------------------------------------- |
| 200  | OK           | Successful read/update/delete                                  |
| 201  | Created      | Successful creation (register, create project/task)            |
| 400  | Bad Request  | Invalid input (duplicate email, missing fields, invalid role)  |
| 401  | Unauthorized | No token or expired token                                      |
| 403  | Forbidden    | Valid token but insufficient role (member trying admin action) |
| 404  | Not Found    | Task/User doesn't exist                                        |
| 500  | Server Error | Database query failure                                         |

---

_This document covers the entire TaskFlow codebase. Use it as a reference to understand and explain any part of the project._
