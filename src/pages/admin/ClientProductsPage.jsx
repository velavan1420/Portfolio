import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import MediaUploader from "../../components/admin/MediaUploader";

const EMPTY_CLIENT_PRODUCT = {
  clientId: "",
  name: "",
  description: "",
  category: "",
  price: "",
  availability: "in_stock",
  status: "draft",
  images: []
};

export default function ClientProductsPage() {
  const [clients, setClients] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clientFilter, setClientFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CLIENT_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  useEffect(() => {
    apiRequest("/clients", { method: "GET" })
      .then((res) => setClients(res.items || []))
      .catch(() => setClients([]));
  }, []);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (clientFilter) params.set("clientId", clientFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search.trim()) params.set("search", search.trim());
      const res = await apiRequest(`/client-products?${params.toString()}`, { method: "GET" });
      setItems(res.items || []);
    } catch (err) {
      addToast(err.message || "Failed to load client products.", "error");
    } finally {
      setLoading(false);
    }
  }, [clientFilter, statusFilter, search, addToast]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  function openNew() {
    setEditingId(null);
    setForm({ ...EMPTY_CLIENT_PRODUCT, clientId: clientFilter || clients[0]?._id || "" });
    setShowForm(true);
  }

  function openEdit(item) {
    setEditingId(item._id);
    setForm({
      clientId: item.clientId?._id || item.clientId || "",
      name: item.name || "",
      description: item.description || "",
      category: item.category || "",
      price: item.price ?? "",
      availability: item.availability || "in_stock",
      status: item.status || "draft",
      images: item.images || []
    });
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.clientId) {
      addToast("Please select a client store.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price) };
      if (editingId) {
        await apiRequest(`/client-products/${editingId}`, { method: "PUT", body: payload });
        addToast("Client product updated.", "success");
      } else {
        await apiRequest("/client-products", { method: "POST", body: payload });
        addToast("Client product created.", "success");
      }
      setShowForm(false);
      await loadItems();
    } catch (err) {
      addToast(err.message || "Failed to save client product.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/client-products/${deleteTarget._id}`, { method: "DELETE" });
      addToast("Client product deleted.", "success");
      setDeleteTarget(null);
      await loadItems();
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
          <h1>Client E-commerce Products</h1>
          <p className="admin-muted">
            Isolated per-client product catalogs. Each product is strictly scoped to its client ID.
          </p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          onClick={openNew}
          disabled={clients.length === 0}
        >
          + Add Client Product
        </button>
      </div>

      <div className="admin-toolbar">
        <select value={clientFilter} onChange={(e) => setClientFilter(e.target.value)}>
          <option value="">All Clients</option>
          {clients.map((c) => (
            <option key={c._id} value={c._id}>
              {c.businessName}
            </option>
          ))}
        </select>
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {showForm && (
        <form className="admin-card admin-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Client Product" : "New Client Product"}</h2>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Client Store *</label>
              <select
                required
                value={form.clientId}
                onChange={(e) => setForm({ ...form, clientId: e.target.value })}
              >
                <option value="">Select client...</option>
                {clients.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.businessName}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-field">
              <label>Product Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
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
              <label>Price *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Availability</label>
              <select
                value={form.availability}
                onChange={(e) => setForm({ ...form, availability: e.target.value })}
              >
                <option value="in_stock">In Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>
            <div className="admin-field">
              <label>Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="admin-field">
            <label>Description</label>
            <textarea
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label>Product Images</label>
            <MediaUploader
              images={form.images}
              folder="client-products"
              entityType="client_product"
              multiple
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
              {saving ? "Saving..." : "Save Client Product"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="admin-state-box">Loading client products...</div>
      ) : items.length === 0 ? (
        <div className="admin-state-box">No client products found.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Client Store</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>{item.clientId?.businessName || "—"}</td>
                  <td>{item.category}</td>
                  <td>₹{item.price}</td>
                  <td>
                    <span className={`admin-badge admin-badge-${item.status}`}>{item.status}</span>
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
        title="Delete Client Product"
        message={`Delete "${deleteTarget?.name}" from this client catalog?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
