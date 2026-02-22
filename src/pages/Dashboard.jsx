import { useState, useEffect } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import StatCard from "../components/StatCard";
import UserCard from "../components/UserCard";
import {
  HiOutlineFolder,
  HiOutlineClipboardList,
  HiOutlineClock,
  HiOutlineRefresh,
  HiOutlineCheckCircle,
  HiOutlineUserGroup,
  HiOutlineUsers,
} from "react-icons/hi";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [teamUsers, setTeamUsers] = useState([]);

  const isAdmin = user?.role === "admin";
  const isManagerOrAdmin = isAdmin || user?.role === "manager";

  useEffect(() => {
    fetchStats();
    if (isManagerOrAdmin) fetchUsers();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get("/dashboard");
      setStats(res.data);
    } catch (err) {
      console.error("Failed to fetch stats", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setTeamUsers(res.data);
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      toast.success(`Role changed to ${newRole}`);
      fetchUsers();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change role");
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (
      !confirm(
        `Are you sure you want to delete ${userName}? This cannot be undone.`,
      )
    )
      return;
    try {
      await api.delete(`/users/${userId}`);
      toast.success(`${userName} has been removed`);
      fetchUsers();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete user");
    }
  };

  if (loading) return <div className="spinner" />;

  const totalTasks = stats?.total_tasks || 0;
  const pending = stats?.pending_tasks || 0;
  const inProgress = stats?.in_progress_tasks || 0;
  const completed = stats?.completed_tasks || 0;
  const getPercent = (val) =>
    totalTasks > 0 ? ((val / totalTasks) * 100).toFixed(1) : 0;

  const managers = teamUsers.filter((u) => u.role === "manager");
  const members = teamUsers.filter((u) => u.role === "member");

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>
          Welcome back, <strong>{user?.name}</strong>! Here's your overview.
        </p>
      </div>

      <div className="stats-grid">
        <StatCard
          icon={<HiOutlineFolder />}
          label="Total Projects"
          value={stats?.total_projects ?? 0}
          className="total-projects"
        />
        <StatCard
          icon={<HiOutlineClipboardList />}
          label="Total Tasks"
          value={totalTasks}
          className="total-tasks"
        />
        <StatCard
          icon={<HiOutlineClock />}
          label="Pending"
          value={pending}
          className="pending"
        />
        <StatCard
          icon={<HiOutlineRefresh />}
          label="In Progress"
          value={inProgress}
          className="in-progress"
        />
        <StatCard
          icon={<HiOutlineCheckCircle />}
          label="Completed"
          value={completed}
          className="completed"
        />
      </div>

      {isManagerOrAdmin && (
        <div style={{ marginBottom: "2rem" }}>
          <h2
            style={{
              fontSize: "1.1rem",
              fontWeight: 600,
              color: "var(--text-heading)",
              marginBottom: "1rem",
            }}
          >
            Team Overview
            {isAdmin && (
              <span
                style={{
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                  fontWeight: 400,
                }}
              >
                {" "}
                — You can change roles & remove users
              </span>
            )}
          </h2>

          <div className="stats-grid" style={{ marginBottom: "1.5rem" }}>
            {isAdmin && (
              <StatCard
                icon={<HiOutlineUserGroup />}
                label="Managers"
                value={stats?.total_managers ?? 0}
                className="total-projects"
              />
            )}
            <StatCard
              icon={<HiOutlineUsers />}
              label="Members"
              value={stats?.total_members ?? 0}
              className="total-tasks"
            />
          </div>

          {isAdmin && managers.length > 0 && (
            <div style={{ marginBottom: "1.5rem" }}>
              <h3
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 600,
                  color: "var(--text-heading)",
                  marginBottom: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <HiOutlineUserGroup
                  style={{ color: "var(--accent-primary)" }}
                />{" "}
                Managers
              </h3>
              <div className="items-grid">
                {managers.map((u) => (
                  <UserCard
                    key={u.id}
                    user={u}
                    gradient="linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))"
                    showControls={isAdmin}
                    onRoleChange={handleRoleChange}
                    onDelete={handleDeleteUser}
                  />
                ))}
              </div>
            </div>
          )}

          {members.length > 0 && (
            <div>
              <h3
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 600,
                  color: "var(--text-heading)",
                  marginBottom: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <HiOutlineUsers style={{ color: "var(--accent-secondary)" }} />{" "}
                Members
              </h3>
              <div className="items-grid">
                {members.map((u) => (
                  <UserCard
                    key={u.id}
                    user={u}
                    gradient="linear-gradient(135deg, var(--accent-secondary), #74b9ff)"
                    showControls={isAdmin}
                    onRoleChange={handleRoleChange}
                    onDelete={handleDeleteUser}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {totalTasks > 0 && (
        <div className="card">
          <div className="distribution-bar-container">
            <h3>Task Distribution</h3>
            <div className="distribution-bar">
              <div
                className="segment pending"
                style={{ width: `${getPercent(pending)}%` }}
              />
              <div
                className="segment in-progress"
                style={{ width: `${getPercent(inProgress)}%` }}
              />
              <div
                className="segment completed"
                style={{ width: `${getPercent(completed)}%` }}
              />
            </div>
            <div className="distribution-legend">
              <div className="legend-item">
                <span className="legend-dot pending" /> Pending ({pending})
              </div>
              <div className="legend-item">
                <span className="legend-dot in-progress" /> In Progress (
                {inProgress})
              </div>
              <div className="legend-item">
                <span className="legend-dot completed" /> Completed ({completed}
                )
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
