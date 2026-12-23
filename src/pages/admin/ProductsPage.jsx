import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import MediaUploader from "../../components/admin/MediaUploader";

const EMPTY_PRODUCT = {
  name: "",
  description: "",
  category: "Hardware",
  images: []
};

export default function ProductsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (categoryFilter !== "all") params.set("category", categoryFilter);
      const res = await apiRequest(`/products?${params.toString()}`, { method: "GET" });
      setItems(res.items || []);
    } catch (err) {
      setError(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setShowForm(true);
  }

  function openEdit(item) {
    setEditingId(item._id);
    setForm({
      name: item.name || "",
      description: item.description || "",
      category: item.category === "Software" ? "Software" : "Hardware",
      images: item.images || []
    });
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        images: form.images
      };

      if (editingId) {
        await apiRequest(`/products/${editingId}`, { method: "PUT", body: payload });
        addToast("Product updated successfully.", "success");
      } else {
        await apiRequest("/products", { method: "POST", body: payload });
        addToast("Product created successfully.", "success");
      }
      setShowForm(false);
      await loadProducts();
    } catch (err) {
      addToast(err.message || "Failed to save product.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/products/${deleteTarget._id}`, { method: "DELETE" });
      addToast("Product deleted.", "success");
      setDeleteTarget(null);
      await loadProducts();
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
          <h1>Own Products</h1>
          <p className="admin-muted">Manage Velavan Websites&apos; own product catalog.</p>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={openNew}>
          + Add Product
        </button>
      </div>

      <div className="admin-toolbar">
        <input
          type="search"
          placeholder="Search by product name or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="all">All Categories</option>
          <option value="Hardware">Hardware</option>
          <option value="Software">Software</option>
        </select>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      {showForm && (
        <form className="admin-card admin-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Product" : "New Product"}</h2>
          <div className="admin-form-grid">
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
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Hardware">Hardware</option>
                <option value="Software">Software</option>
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
            <label>Add Media (JPG, JPEG, PNG, WEBP images or MP4, WEBM, MOV videos)</label>
            <MediaUploader
              images={form.images}
              folder="products"
              entityType="product"
              multiple
              allowVideo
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
              {saving ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="admin-state-box">Loading products...</div>
      ) : items.length === 0 ? (
        <div className="admin-state-box">No products found.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Media</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>{item.category}</td>
                  <td>{item.images?.length || 0} file(s)</td>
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
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
