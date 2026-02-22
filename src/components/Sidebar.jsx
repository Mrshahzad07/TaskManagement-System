import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ThemeToggleButton from "./ThemeToggleButton";
import {
  HiOutlineViewGrid,
  HiOutlineFolder,
  HiOutlineClipboardList,
  HiOutlineLogout,
} from "react-icons/hi";

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const allNavItems = [
    { to: "/dashboard", label: "Dashboard", icon: <HiOutlineViewGrid /> },
    { to: "/projects", label: "Projects", icon: <HiOutlineFolder /> },
    { to: "/my-tasks", label: "My Tasks", icon: <HiOutlineClipboardList /> },
  ];

  const navItems =
    user?.role === "admin"
      ? allNavItems.filter((item) => item.to !== "/my-tasks")
      : allNavItems;

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      <div className="sidebar-brand">
        <div className="brand-icon">📋</div>
        <h2>TaskFlow</h2>
        <button className="sidebar-close" onClick={onClose} title="Close menu">
          ✕
        </button>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">Menu</div>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `nav-link ${isActive || location.pathname.startsWith(item.to) ? "active" : ""}`
            }
            onClick={onClose}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <ThemeToggleButton variant="sidebar" />
        <div className="sidebar-user">
          <div className="user-avatar">{getInitials(user?.name)}</div>
          <div className="user-info">
            <div className="user-name">{user?.name || "User"}</div>
            <div className="user-role">{user?.role || "member"}</div>
          </div>
          <button className="logout-btn" onClick={logout} title="Logout">
            <HiOutlineLogout />
          </button>
        </div>
      </div>
    </aside>
  );
}
