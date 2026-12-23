import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import MediaUploader from "../../components/admin/MediaUploader";

const EMPTY_SERVICE = {
  title: "",
  description: "",
  pricingInfo: "",
  icon: "monitor",
  displayOrder: 0,
  status: "published",
  images: []
};

export default function ServicesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const loadServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/services", { method: "GET" });
      setItems(res.items || []);
    } catch (err) {
      addToast(err.message || "Failed to load services.", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  function openNew() {
    setEditingId(null);
    setForm({ ...EMPTY_SERVICE, displayOrder: items.length + 1 });
    setShowForm(true);
  }

  function openEdit(item) {
    setEditingId(item._id);
    setForm({
      title: item.title || "",
      description: item.description || "",
      pricingInfo: item.pricingInfo || "",
      icon: item.icon || "monitor",
      displayOrder: item.displayOrder ?? 0,
      status: item.status || "published",
      images: item.image ? [item.image] : []
    });
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        pricingInfo: form.pricingInfo,
        icon: form.icon,
        displayOrder: Number(form.displayOrder || 0),
        status: form.status,
        image: form.images[0] || null
      };

      if (editingId) {
        await apiRequest(`/services/${editingId}`, { method: "PUT", body: payload });
        addToast("Service updated.", "success");
      } else {
        await apiRequest("/services", { method: "POST", body: payload });
        addToast("Service added.", "success");
      }
      setShowForm(false);
      await loadServices();
    } catch (err) {
      addToast(err.message || "Failed to save service.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/services/${deleteTarget._id}`, { method: "DELETE" });
      addToast("Service deleted.", "success");
      setDeleteTarget(null);
      await loadServices();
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
          <h1>Services Management</h1>
          <p className="admin-muted">Manage agency services displayed on the public website.</p>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={openNew}>
          + Add Service
        </button>
      </div>

      {showForm && (
        <form className="admin-card admin-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Service" : "New Service"}</h2>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Service Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Pricing Info (Optional)</label>
              <input
                placeholder="e.g. Custom Quote"
                value={form.pricingInfo}
                onChange={(e) => setForm({ ...form, pricingInfo: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Icon Key</label>
              <select
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
              >
                <option value="monitor">Monitor (Business)</option>
                <option value="cart">Cart (E-commerce)</option>
                <option value="coffee">Coffee (Restaurant)</option>
                <option value="graduation">Graduation (Education)</option>
                <option value="layers">Layers (Frontend)</option>
                <option value="database">Database (Backend)</option>
              </select>
            </div>
            <div className="admin-field">
              <label>Display Order</label>
              <input
                type="number"
                min="0"
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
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
            <label>Service Image (Optional)</label>
            <MediaUploader
              images={form.images}
              folder="services"
              entityType="service"
              onChange={(imgs) => setForm({ ...form, images: imgs })}
            />
          </div>

          <div className="admin-form-actions">
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Service"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="admin-state-box">Loading services...</div>
      ) : items.length === 0 ? (
        <div className="admin-state-box">No services configured.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Service</th>
                <th>Pricing</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>{item.displayOrder}</td>
                  <td>
                    <strong>{item.title}</strong>
                  </td>
                  <td>{item.pricingInfo || "—"}</td>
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
        title="Delete Service"
        message={`Delete "${deleteTarget?.title}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
