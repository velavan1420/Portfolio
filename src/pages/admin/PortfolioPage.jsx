import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import MediaUploader from "../../components/admin/MediaUploader";

const EMPTY_PROJECT = {
  title: "",
  description: "",
  category: "Web Design",
  label: "Demo Project",
  technologies: "React, CSS3, Node.js",
  projectUrl: "",
  githubUrl: "",
  featured: false,
  status: "published",
  screenshots: []
};

export default function PortfolioPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/portfolio", { method: "GET" });
      setItems(res.items || []);
    } catch (err) {
      addToast(err.message || "Failed to load portfolio projects.", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
    setShowForm(true);
  }

  function openEdit(item) {
    setEditingId(item._id);
    setForm({
      title: item.title || "",
      description: item.description || "",
      category: item.category || "",
      label: item.label || "Demo Project",
      technologies: (item.technologies || []).join(", "),
      projectUrl: item.projectUrl || "",
      githubUrl: item.githubUrl || "",
      featured: Boolean(item.featured),
      status: item.status || "published",
      screenshots: item.screenshots || []
    });
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        technologies: form.technologies
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      };

      if (editingId) {
        await apiRequest(`/portfolio/${editingId}`, { method: "PUT", body: payload });
        addToast("Portfolio project updated.", "success");
      } else {
        await apiRequest("/portfolio", { method: "POST", body: payload });
        addToast("Portfolio project created.", "success");
      }
      setShowForm(false);
      await loadProjects();
    } catch (err) {
      addToast(err.message || "Failed to save project.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/portfolio/${deleteTarget._id}`, { method: "DELETE" });
      addToast("Project deleted.", "success");
      setDeleteTarget(null);
      await loadProjects();
    } catch (err) {
      addToast(err.message || "Delete failed.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Portfolio Management</h1>
          <p className="admin-muted">
            Manage Demo, Concept, and Completed Client projects with transparent labels.
          </p>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={openNew}>
          + Add Project
        </button>
      </div>

      {showForm && (
        <form className="admin-card admin-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Project" : "New Project"}</h2>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Project Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Category *</label>
              <input
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Project Label *</label>
              <select
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
              >
                <option value="Demo Project">Demo Project</option>
                <option value="Concept Design">Concept Design</option>
                <option value="Completed Client Project">Completed Client Project</option>
              </select>
            </div>
            <div className="admin-field">
              <label>Live Website URL</label>
              <input
                type="url"
                placeholder="https://example.com"
                value={form.projectUrl}
                onChange={(e) => setForm({ ...form, projectUrl: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>GitHub URL (Optional)</label>
              <input
                type="url"
                placeholder="https://github.com/..."
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Technologies (comma-separated)</label>
              <input
                value={form.technologies}
                onChange={(e) => setForm({ ...form, technologies: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="published">Published</option>
                <option value="hidden">Hidden</option>
              </select>
            </div>
          </div>

          <div className="admin-field">
            <label>Description *</label>
            <textarea
              rows="3"
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label>Project Screenshot / Thumbnail (JPG, JPEG, PNG, WEBP — max 5MB)</label>
            <MediaUploader
              images={form.screenshots}
              folder="portfolio"
              entityType="portfolio"
              multiple
              onChange={(imgs) => setForm({ ...form, screenshots: imgs })}
            />
          </div>

          <label className="admin-checkbox">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            <span>Featured Project</span>
          </label>

          <div className="admin-form-actions">
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Project"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="admin-state-box">Loading portfolio projects...</div>
      ) : items.length === 0 ? (
        <div className="admin-state-box">No portfolio projects found.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Label</th>
                <th>Category</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.title}</strong>
                    {item.featured && <span className="admin-badge admin-badge-gold">Featured</span>}
                  </td>
                  <td>{item.label}</td>
                  <td>{item.category}</td>
                  <td>
                    <span className={`admin-badge admin-badge-${item.status === "published" ? "published" : "draft"}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="admin-actions-cell">
                    <button
                      type="button"
                      className="admin-btn admin-btn-sm admin-btn-outline"
                      onClick={() => openEdit(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn-sm admin-btn-danger"
                      onClick={() => setDeleteTarget(item)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={`Delete "${deleteTarget?.title}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
