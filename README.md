# TaskFlow - Task Management System

Hey! This is my Task Management System project that I built to learn full-stack development. It's a web app where teams can manage projects and tasks together. I named it **TaskFlow** ✨

## What it does

- Users can **register** and **login** (JWT authentication)
- Create **projects** and add **tasks** to them
- Assign tasks to team members with **priority** and **due dates**
- Change task **status** (Pending → In Progress → Completed)
- **Dashboard** with stats and a task distribution bar
- **Role-based access** — Admin, Manager, and Member roles
- Admins can **change user roles** and **delete users**
- **Dark mode / Light mode** toggle that saves your preference
- Fully **responsive** — works on mobile too

## Tech Stack

| Layer         | Tech                                                      |
| ------------- | --------------------------------------------------------- |
| Frontend      | React.js, React Router, React Icons                       |
| Styling       | Vanilla CSS with CSS Variables (custom dark/light themes) |
| Backend       | Node.js, Express.js                                       |
| Database      | MySQL                                                     |
| Auth          | JWT (JSON Web Tokens)                                     |
| Build Tool    | Vite                                                      |
| Notifications | React Hot Toast                                           |

## Project Structure

```
task-management-system/
├── backend/
│   ├── config/         # Database connection
│   ├── controllers/    # Route logic (auth, tasks, projects, users, dashboard)
│   ├── middleware/      # JWT auth middleware
│   ├── routes/          # API route definitions
│   └── server.js        # Express server entry point
│
├── src/
│   ├── components/      # Reusable UI components
│   │   ├── StatCard.jsx
│   │   ├── UserCard.jsx
│   │   ├── Modal.jsx
│   │   ├── EmptyState.jsx
│   │   ├── ThemeToggleButton.jsx
│   │   ├── Sidebar.jsx
│   │   ├── Layout.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── context/         # React Context for global state
│   │   ├── AuthContext.jsx   # Login/logout state
│   │   └── ThemeContext.jsx  # Dark/light mode state
│   │
│   ├── pages/           # Application pages
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Projects.jsx
│   │   ├── Tasks.jsx
│   │   └── MyTasks.jsx
│   │
│   ├── services/
│   │   └── api.js       # Axios instance with interceptors
│   │
│   ├── App.jsx          # Root component with routing
│   ├── index.css        # All styles + theme variables
│   └── main.jsx         # React entry point
│
├── package.json
└── vite.config.js
```

## How to Run

### 1. Clone the repo

```bash
git clone https://github.com/your-username/task-management-system.git
cd task-management-system
```

### 2. Setup the database

Create a MySQL database and run the SQL to create tables for `users`, `projects`, and `tasks`. Then create a `.env` file inside the `backend/` folder:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=task_management
JWT_SECRET=your_secret_key
PORT=5000
```

### 3. Install dependencies & start

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Start backend server
npm run dev

# In a new terminal, start frontend
cd ..
npm run dev
```

Frontend runs on `http://localhost:5173` and backend on `http://localhost:5000`.

## User Roles

| Role        | Can do                                                                         |
| ----------- | ------------------------------------------------------------------------------ |
| **Admin**   | Everything — manage users, change roles, delete users, create projects & tasks |
| **Manager** | Create projects & tasks, assign tasks, view team members                       |
| **Member**  | View assigned tasks, update task status                                        |

## API Endpoints

| Method | Endpoint                 | Description              |
| ------ | ------------------------ | ------------------------ |
| POST   | `/api/auth/register`     | Register a new user      |
| POST   | `/api/auth/login`        | Login and get JWT token  |
| GET    | `/api/dashboard`         | Get dashboard statistics |
| GET    | `/api/projects`          | Get all projects         |
| POST   | `/api/projects`          | Create a new project     |
| GET    | `/api/tasks/project/:id` | Get tasks for a project  |
| POST   | `/api/tasks`             | Create a new task        |
| PUT    | `/api/tasks/:id`         | Update a task            |
| PUT    | `/api/tasks/:id/status`  | Update task status       |
| DELETE | `/api/tasks/:id`         | Delete a task            |
| GET    | `/api/tasks/my-tasks`    | Get tasks assigned to me |
| GET    | `/api/users`             | Get all users            |
| PUT    | `/api/users/:id/role`    | Change user role (admin) |
| DELETE | `/api/users/:id`         | Delete a user (admin)    |

## Things I Learned Building This

- How to set up a **React + Vite** project from scratch
- Building **REST APIs** with Express and connecting to MySQL
- **JWT authentication** — tokens, middleware, protected routes
- **React Context API** for managing global state (auth + theme)
- Making **reusable components** to keep code DRY
- **CSS Variables** for theming (dark/light mode)
- **Role-based access control** on both frontend and backend
- Handling **forms, modals, and API calls** in React

## Screenshots

> _Will add screenshots soon!_

---

Built with ❤️ while learning React and Node.js
