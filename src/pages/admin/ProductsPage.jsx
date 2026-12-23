import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import MediaUploader from "../../components/admin/MediaUploader";

const EMPTY_PRODUCT = {
  name: "",
  slug: "",
  description: "",
  specifications: "",
  category: "Hardware",
  price: "",
  discountPrice: "",
  stock: 0,
  availability: "in_stock",
  sku: "",
  status: "draft",
  featured: false,
  images: []
};

export default function ProductsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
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
      if (statusFilter !== "all") params.set("status", statusFilter);
      const res = await apiRequest(`/products?${params.toString()}`, { method: "GET" });
      setItems(res.items || []);
    } catch (err) {
      setError(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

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
      slug: item.slug || "",
      description: item.description || "",
      specifications: item.specifications || "",
      category: item.category || "",
      price: item.price ?? "",
      discountPrice: item.discountPrice ?? "",
      stock: item.stock ?? 0,
      availability: item.availability || "in_stock",
      sku: item.sku || "",
      status: item.status || "draft",
      featured: Boolean(item.featured),
      images: item.images || []
    });
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPrice: form.discountPrice === "" ? null : Number(form.discountPrice),
        stock: Number(form.stock || 0)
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
          <h1>Own Physical Products</h1>
          <p className="admin-muted">Manage Velavan Websites&apos; own physical product catalog.</p>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={openNew}>
          + Add Product
        </button>
      </div>

      <div className="admin-toolbar">
        <input
          type="search"
          placeholder="Search by name, SKU, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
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
              <label>SKU / Code *</label>
              <input
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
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
              <label>Discount Price</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Stock Quantity</label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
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
                <option value="preorder">Pre-order</option>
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
            <label>Description *</label>
            <textarea
              rows="3"
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label>Specifications</label>
            <textarea
              rows="2"
              value={form.specifications}
              onChange={(e) => setForm({ ...form, specifications: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label>Product Images</label>
            <MediaUploader
              images={form.images}
              folder="products"
              entityType="product"
              multiple
              onChange={(imgs) => setForm({ ...form, images: imgs })}
            />
          </div>

          <label className="admin-checkbox">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            <span>Featured Product</span>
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
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.name}</strong>
                    {item.featured && <span className="admin-badge admin-badge-gold">Featured</span>}
                  </td>
                  <td>{item.sku}</td>
                  <td>{item.category}</td>
                  <td>
                    {item.discountPrice != null ? (
                      <>
                        <strong>₹{item.discountPrice}</strong>{" "}
                        <s className="admin-muted">₹{item.price}</s>
                      </>
                    ) : (
                      `₹${item.price}`
                    )}
                  </td>
                  <td>{item.stock}</td>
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
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
