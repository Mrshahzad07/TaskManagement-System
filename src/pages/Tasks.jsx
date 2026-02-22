import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import Modal from "../components/Modal";
import EmptyState from "../components/EmptyState";
import {
  HiOutlinePlus,
  HiOutlineCalendar,
  HiOutlineUser,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineArrowLeft,
  HiOutlineClipboardList,
} from "react-icons/hi";

const EMPTY_FORM = {
  title: "",
  description: "",
  priority: "medium",
  assigned_to: "",
  due_date: "",
};

export default function Tasks() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, [projectId]);

  const fetchTasks = async () => {
    try {
      const res = await api.get(`/tasks/project/${projectId}`);
      setTasks(res.data);
    } catch (err) {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Task title is required");

    setSubmitting(true);
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask.id}`, form);
        toast.success("Task updated!");
      } else {
        await api.post("/tasks", { ...form, project_id: projectId });
        toast.success("Task created!");
      }
      closeModal();
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await api.put(`/tasks/${taskId}/status`, { status });
      toast.success("Status updated");
      fetchTasks();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (taskId) => {
    if (!confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      toast.success("Task deleted");
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete");
    }
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority || "medium",
      assigned_to: task.assigned_to || "",
      due_date: task.due_date ? task.due_date.split("T")[0] : "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
    setForm(EMPTY_FORM);
  };

  const updateForm = (field, value) => setForm({ ...form, [field]: value });

  const formatDate = (d) => {
    if (!d) return null;
    return new Date(d).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div
            style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
          >
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => navigate("/projects")}
              title="Back to Projects"
            >
              <HiOutlineArrowLeft />
            </button>
            <div>
              <h1>Project Tasks</h1>
              <p>
                {tasks.length} task{tasks.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            <HiOutlinePlus /> New Task
          </button>
        </div>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={<HiOutlineClipboardList />}
          title="No tasks yet"
          message="Create tasks to get your team working."
        />
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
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
                  {task.assigned_user && (
                    <span className="task-meta-item">
                      <HiOutlineUser /> {task.assigned_user}
                    </span>
                  )}
                  {task.due_date && (
                    <span className="task-meta-item">
                      <HiOutlineCalendar /> {formatDate(task.due_date)}
                    </span>
                  )}
                </div>
                <div className="task-actions">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => openEdit(task)}
                  >
                    <HiOutlinePencil />
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(task.id)}
                  >
                    <HiOutlineTrash />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingTask ? "Edit Task" : "Create New Task"}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              placeholder="e.g. Design homepage mockup"
              value={form.title}
              onChange={(e) => updateForm("title", e.target.value)}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              rows="3"
              placeholder="Task details..."
              value={form.description}
              onChange={(e) => updateForm("description", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Priority</label>
            <select
              value={form.priority}
              onChange={(e) => updateForm("priority", e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="form-group">
            <label>Assign To</label>
            <select
              value={form.assigned_to}
              onChange={(e) => updateForm("assigned_to", e.target.value)}
            >
              <option value="">Select a user</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Due Date</label>
            <input
              type="date"
              value={form.due_date}
              onChange={(e) => updateForm("due_date", e.target.value)}
            />
          </div>
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeModal}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : editingTask
                  ? "Update Task"
                  : "Create Task"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
