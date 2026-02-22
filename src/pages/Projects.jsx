import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import Modal from "../components/Modal";
import EmptyState from "../components/EmptyState";
import {
  HiOutlinePlus,
  HiOutlineFolder,
  HiOutlineCalendar,
  HiOutlineTrash,
} from "react-icons/hi";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const canManage = user?.role === "admin" || user?.role === "manager";

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
    } catch (err) {
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Project name is required");

    setSubmitting(true);
    try {
      await api.post("/projects", form);
      toast.success("Project created!");
      closeModal();
      fetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create project");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (e, projectId, projectName) => {
    e.stopPropagation(); // Prevent card click (navigation)
    if (
      !confirm(
        `Delete "${projectName}" and all its tasks? This cannot be undone.`,
      )
    )
      return;

    try {
      await api.delete(`/projects/${projectId}`);
      toast.success("Project deleted");
      fetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete project");
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setForm({ name: "", description: "" });
  };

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
          <div>
            <h1>Projects</h1>
            <p>
              {projects.length} project{projects.length !== 1 ? "s" : ""}
            </p>
          </div>
          {canManage && (
            <button
              className="btn btn-primary"
              onClick={() => setShowModal(true)}
            >
              <HiOutlinePlus /> New Project
            </button>
          )}
        </div>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={<HiOutlineFolder />}
          title="No projects yet"
          message="Create your first project to get started."
        />
      ) : (
        <div className="items-grid">
          {projects.map((project) => (
            <div
              key={project.id}
              className="item-card"
              onClick={() => navigate(`/projects/${project.id}/tasks`)}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <h3 className="item-title">
                  {project.project_name || project.name}
                </h3>
                {canManage && (
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={(e) =>
                      handleDelete(
                        e,
                        project.id,
                        project.project_name || project.name,
                      )
                    }
                    title="Delete project"
                    style={{ flexShrink: 0, marginLeft: "0.5rem" }}
                  >
                    <HiOutlineTrash />
                  </button>
                )}
              </div>
              {project.description && (
                <p className="item-desc">{project.description}</p>
              )}
              {project.created_at && (
                <div className="item-meta">
                  <HiOutlineCalendar /> {formatDate(project.created_at)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={closeModal} title="Create New Project">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Project Name</label>
            <input
              type="text"
              placeholder="e.g. Website Redesign"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              rows="3"
              placeholder="What is this project about?"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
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
              {submitting ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
