import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";
import ConfirmDialog from "../../components/admin/ConfirmDialog";

export default function EnquiriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [activeEnquiry, setActiveEnquiry] = useState(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("new");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search.trim()) params.set("search", search.trim());
      const res = await apiRequest(`/enquiries?${params.toString()}`, { method: "GET" });
      setItems(res.items || []);
    } catch (err) {
      addToast(err.message || "Failed to load enquiries.", "error");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, addToast]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  function openInspect(item) {
    setActiveEnquiry(item);
    setStatus(item.status || "new");
    setNotes(item.internalNotes || "");
  }

  async function handleUpdate(event) {
    event.preventDefault();
    if (!activeEnquiry) return;
    setSaving(true);
    try {
      await apiRequest(`/enquiries/${activeEnquiry._id}`, {
        method: "PUT",
        body: { status, internalNotes: notes }
      });
      addToast("Enquiry updated.", "success");
      setActiveEnquiry(null);
      await loadEnquiries();
    } catch (err) {
      addToast(err.message || "Failed to update enquiry.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/enquiries/${deleteTarget._id}`, { method: "DELETE" });
      addToast("Enquiry deleted.", "success");
      setDeleteTarget(null);
      await loadEnquiries();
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
          <h1>Enquiries</h1>
          <p className="admin-muted">Customer enquiries submitted through the public website.</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <input
          type="search"
          placeholder="Search name, email, or service..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {activeEnquiry && (
        <form className="admin-card admin-form" onSubmit={handleUpdate}>
          <div className="admin-card-head">
            <h2>Enquiry from {activeEnquiry.name}</h2>
            <button
              type="button"
              className="admin-btn admin-btn-sm admin-btn-outline"
              onClick={() => setActiveEnquiry(null)}
            >
              Close
            </button>
          </div>
          <p>
            <strong>Email:</strong> {activeEnquiry.email} &bull; <strong>Service:</strong>{" "}
            {activeEnquiry.service}
          </p>
          <p className="admin-enquiry-msg">{activeEnquiry.message}</p>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="new">New</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="admin-field">
            <label>Internal Notes</label>
            <textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Update Enquiry"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="admin-state-box">Loading enquiries...</div>
      ) : items.length === 0 ? (
        <div className="admin-state-box">No enquiries found.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Service</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.name}</strong>
                    <div>
                      <small className="admin-muted">{item.email}</small>
                    </div>
                  </td>
                  <td>{item.service}</td>
                  <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`admin-badge admin-badge-${item.status}`}>
                      {item.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="admin-actions-cell">
                    <button
                      type="button"
                      className="admin-btn admin-btn-sm admin-btn-outline"
                      onClick={() => openInspect(item)}
                    >
                      View / Update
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
        title="Delete Enquiry"
        message={`Delete enquiry from "${deleteTarget?.name}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
