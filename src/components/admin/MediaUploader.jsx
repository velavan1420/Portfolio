import { useRef, useState } from "react";
import { apiRequest } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";

export default function MediaUploader({
  images = [],
  folder = "general",
  entityType = "general",
  multiple = false,
  onChange
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);
  const { addToast } = useToast();

  async function handleFileSelect(event) {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          throw new Error(`"${file.name}" must be a JPG, JPEG, PNG, or WEBP image.`);
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`"${file.name}" exceeds the 5MB size limit.`);
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);
        formData.append("entityType", entityType);

        const res = await apiRequest("/media/upload", {
          method: "POST",
          body: formData,
          isFormData: true
        });
        uploaded.push({
          url: res.media.url,
          publicId: res.media.publicId,
          mediaId: res.media._id
        });
      }

      const next = multiple ? [...images, ...uploaded] : uploaded.slice(0, 1);
      onChange(next);
      addToast(`Uploaded ${uploaded.length} image(s) to Cloudinary.`, "success");
    } catch (err) {
      addToast(err.message || "Image upload failed.", "error");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleRemove(index) {
    const target = images[index];
    const next = images.filter((_, i) => i !== index);
    onChange(next);

    if (target?.mediaId) {
      try {
        await apiRequest(`/media/${target.mediaId}`, { method: "DELETE" });
      } catch (_err) {
        // Non-blocking cleanup if media is referenced elsewhere
      }
    }
  }

  return (
    <div className="admin-uploader">
      <div className="admin-uploader-controls">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif"
          multiple={multiple}
          onChange={handleFileSelect}
          disabled={uploading}
        />
        {uploading && <span className="admin-muted">Uploading to Cloudinary...</span>}
      </div>

      {images.length > 0 && (
        <div className="admin-image-grid">
          {images.map((img, idx) => (
            <div className="admin-image-thumb" key={`${img.publicId || img.url}-${idx}`}>
              <img src={img.url} alt={`Upload ${idx + 1}`} loading="lazy" />
              <button
                type="button"
                className="admin-thumb-remove"
                onClick={() => handleRemove(idx)}
                aria-label="Remove image"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
