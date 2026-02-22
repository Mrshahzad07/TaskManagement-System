import { useState, useEffect } from "react";
import api from "../services/api";
import toast from "react-hot-toast";
import EmptyState from "../components/EmptyState";
import {
  HiOutlineClipboardList,
  HiOutlineCalendar,
  HiOutlineFolder,
} from "react-icons/hi";

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchMyTasks();
  }, []);

  const fetchMyTasks = async () => {
    try {
      const res = await api.get("/tasks/my-tasks");
      setTasks(res.data);
    } catch (err) {
      toast.error("Failed to load your tasks");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await api.put(`/tasks/${taskId}/status`, { status });
      toast.success("Status updated");
      fetchMyTasks();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const formatDate = (d) => {
    if (!d) return null;
    return new Date(d).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const filteredTasks =
    filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  if (loading) return <div className="spinner" />;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1>My Tasks</h1>
            <p>
              {tasks.length} task{tasks.length !== 1 ? "s" : ""} assigned to you
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                className={`btn btn-sm ${filter === opt.value ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setFilter(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={<HiOutlineClipboardList />}
          title={
            filter === "all"
              ? "No tasks assigned"
              : `No ${filter.replace("_", " ")} tasks`
          }
          message="Tasks assigned to you will appear here."
        />
      ) : (
        <div className="task-list">
          {filteredTasks.map((task) => (
            <div key={task.id} className="task-item">
              <div className="task-header">
                <span className="task-title">{task.title}</span>
                <div
                  style={{
                    display: "flex",
                    gap: "0.4rem",
                    alignItems: "center",
                  }}
                >
                  <span className={`badge badge-${task.priority || "medium"}`}>
                    {task.priority || "medium"}
                  </span>
                  <select
                    className="status-select"
                    value={task.status}
                    onChange={(e) =>
                      handleStatusChange(task.id, e.target.value)
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              {task.description && (
                <div className="task-desc">{task.description}</div>
              )}
              <div className="task-footer">
                <div className="task-meta">
                  {task.project_name && (
                    <span className="task-meta-item">
                      <HiOutlineFolder /> {task.project_name}
                    </span>
                  )}
                  {task.due_date && (
                    <span className="task-meta-item">
                      <HiOutlineCalendar /> {formatDate(task.due_date)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
