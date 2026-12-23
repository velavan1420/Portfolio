import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";
import ConfirmDialog from "../../components/admin/ConfirmDialog";

const EMPTY_CLIENT = {
  businessName: "",
  contactName: "",
  email: "",
  phone: "",
  category: "E-commerce",
  active: true,
  notes: ""
};

export default function ClientsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CLIENT);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientProducts, setClientProducts] = useState([]);

  const { addToast } = useToast();

  const loadClients = useCallback(async () => {
    setLoading(true);
    try {
      const params = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      const res = await apiRequest(`/clients${params}`, { method: "GET" });
      setItems(res.items || []);
    } catch (err) {
      addToast(err.message || "Failed to load clients.", "error");
    } finally {
      setLoading(false);
    }
  }, [search, addToast]);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_CLIENT);
    setShowForm(true);
  }

  function openEdit(client) {
    setEditingId(client._id);
    setForm({
      businessName: client.businessName || "",
      contactName: client.contactName || "",
      email: client.email || "",
      phone: client.phone || "",
      category: client.category || "",
      active: client.active !== false,
      notes: client.notes || ""
    });
    setShowForm(true);
  }

  async function viewClientCatalog(client) {
    setSelectedClient(client);
    try {
      const res = await apiRequest(`/client-products?clientId=${client._id}`, { method: "GET" });
      setClientProducts(res.items || []);
    } catch (_err) {
      setClientProducts([]);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/clients/${editingId}`, { method: "PUT", body: form });
        addToast("Client updated.", "success");
      } else {
        await apiRequest("/clients", { method: "POST", body: form });
        addToast("Client registered.", "success");
      }
      setShowForm(false);
      await loadClients();
    } catch (err) {
      addToast(err.message || "Failed to save client.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/clients/${deleteTarget._id}`, { method: "DELETE" });
      addToast("Client deleted.", "success");
      setDeleteTarget(null);
      await loadClients();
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
          <h1>Clients</h1>
          <p className="admin-muted">Private client records protected from public access.</p>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={openNew}>
          + Add Client
        </button>
      </div>

      <div className="admin-toolbar">
        <input
          type="search"
          placeholder="Search business name, contact, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {showForm && (
        <form className="admin-card admin-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Client" : "New Client"}</h2>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Business Name *</label>
              <input
                required
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Contact Person *</label>
              <input
                required
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Phone Number</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Business Category *</label>
              <input
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>
          </div>

          <div className="admin-field">
            <label>Internal Notes</label>
            <textarea
              rows="2"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <label className="admin-checkbox">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            <span>Active Client</span>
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
              {saving ? "Saving..." : "Save Client"}
            </button>
          </div>
        </form>
      )}

      {selectedClient && (
        <div className="admin-card">
          <div className="admin-card-head">
            <h2>{selectedClient.businessName} — Associated Products</h2>
            <button
              type="button"
              className="admin-btn admin-btn-sm admin-btn-outline"
              onClick={() => setSelectedClient(null)}
            >
              Close
            </button>
          </div>
          {clientProducts.length === 0 ? (
            <p className="admin-muted">No products linked to this client yet.</p>
          ) : (
            <ul className="admin-list">
              {clientProducts.map((p) => (
                <li key={p._id} className="admin-list-item">
                  <span>
                    <strong>{p.name}</strong> ({p.category})
                  </span>
                  <span>
                    ₹{p.price} — <span className={`admin-badge admin-badge-${p.status}`}>{p.status}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {loading ? (
        <div className="admin-state-box">Loading clients...</div>
      ) : items.length === 0 ? (
        <div className="admin-state-box">No clients registered yet.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Business</th>
                <th>Contact</th>
                <th>Category</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((client) => (
                <tr key={client._id}>
                  <td>
                    <strong>{client.businessName}</strong>
                  </td>
                  <td>
                    <div>{client.contactName}</div>
                    <small className="admin-muted">
                      {client.email} {client.phone ? `• ${client.phone}` : ""}
                    </small>
                  </td>
                  <td>{client.category}</td>
                  <td>
                    <span className={`admin-badge ${client.active ? "admin-badge-published" : "admin-badge-draft"}`}>
                      {client.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="admin-actions-cell">
                    <button
                      type="button"
                      className="admin-btn admin-btn-sm admin-btn-outline"
                      onClick={() => viewClientCatalog(client)}
                    >
                      Products
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn-sm admin-btn-outline"
                      onClick={() => openEdit(client)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn-sm admin-btn-danger"
                      onClick={() => setDeleteTarget(client)}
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
        title="Delete Client"
        message={`Delete client "${deleteTarget?.businessName}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
