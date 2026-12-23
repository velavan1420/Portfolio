import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import MediaUploader from "../../components/admin/MediaUploader";

export default function MediaLibraryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [entityFilter, setEntityFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (entityFilter !== "all") params.set("entityType", entityFilter);
      if (search.trim()) params.set("search", search.trim());
      const res = await apiRequest(`/media?${params.toString()}`, { method: "GET" });
      setItems(res.items || []);
    } catch (err) {
      addToast(err.message || "Failed to load media library.", "error");
    } finally {
      setLoading(false);
    }
  }, [entityFilter, search, addToast]);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/media/${deleteTarget._id}`, { method: "DELETE" });
      addToast("Media deleted from Cloudinary and database.", "success");
      setDeleteTarget(null);
      await loadMedia();
    } catch (err) {
      addToast(err.message || "Failed to delete media.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Media Library</h1>
          <p className="admin-muted">Centralized Cloudinary media storage across all modules.</p>
        </div>
      </div>

      <div className="admin-card">
        <h2>Upload New Media</h2>
        <MediaUploader
          images={[]}
          folder={entityFilter === "all" ? "general" : entityFilter}
          entityType={entityFilter === "all" ? "general" : entityFilter}
          multiple
          onChange={() => loadMedia()}
        />
      </div>

      <div className="admin-toolbar">
        <input
          type="search"
          placeholder="Search filename..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)}>
          <option value="all">All Categories</option>
          <option value="product">Own Products</option>
          <option value="client_product">Client Products</option>
          <option value="service">Services</option>
          <option value="portfolio">Portfolio</option>
          <option value="general">General</option>
        </select>
      </div>

      {loading ? (
        <div className="admin-state-box">Loading media...</div>
      ) : items.length === 0 ? (
        <div className="admin-state-box">No media files found.</div>
      ) : (
        <div className="admin-media-grid">
          {items.map((item) => (
            <div className="admin-media-card" key={item._id}>
              <img src={item.url} alt={item.originalName || "Media asset"} loading="lazy" />
              <div className="admin-media-meta">
                <strong>{item.originalName || item.publicId}</strong>
                <small className="admin-muted">
                  {item.entityType} &bull; {Math.round((item.bytes || 0) / 1024)} KB
                </small>
                <button
                  type="button"
                  className="admin-btn admin-btn-sm admin-btn-danger"
                  onClick={() => setDeleteTarget(item)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media"
        message={`Permanently delete "${deleteTarget?.originalName || deleteTarget?.publicId}" from Cloudinary?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
