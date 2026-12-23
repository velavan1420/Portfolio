import { useRef, useState } from "react";
import { apiRequest } from "../../services/apiClient";
import { useToast } from "../../context/ToastContext";

const IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const VIDEO_MIME = new Set(["video/mp4", "video/webm", "video/quicktime"]);

function isVideoMedia(item) {
  if (item?.resourceType === "video") return true;
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(item?.url || "");
}

export default function MediaUploader({
  images = [],
  folder = "general",
  entityType = "general",
  multiple = false,
  allowVideo = false,
  onChange
}) {
  const [uploading, setUploading] = useState(false);
  const [progressText, setProgressText] = useState("");
  const inputRef = useRef(null);
  const { addToast } = useToast();

  async function handleFileSelect(event) {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    setProgressText(`Preparing ${files.length} file(s)...`);

    try {
      const uploaded = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const isImg = IMAGE_MIME.has(file.type);
        const isVid = allowVideo && VIDEO_MIME.has(file.type);

        if (!isImg && !isVid) {
          throw new Error(
            allowVideo
              ? `"${file.name}" must be JPG, JPEG, PNG, WEBP, MP4, WEBM, or MOV.`
              : `"${file.name}" must be a JPG, JPEG, PNG, or WEBP image.`
          );
        }

        const maxBytes = isVid ? 50 * 1024 * 1024 : 5 * 1024 * 1024;
        if (file.size > maxBytes) {
          throw new Error(
            `"${file.name}" exceeds the ${isVid ? "50MB video" : "5MB image"} limit.`
          );
        }

        setProgressText(`Uploading ${i + 1} of ${files.length}...`);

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
          mediaId: res.media._id,
          resourceType: res.media.resourceType || (isVid ? "video" : "image")
        });
      }

      const next = multiple ? [...images, ...uploaded] : uploaded.slice(0, 1);
      onChange(next);
      addToast(`Uploaded ${uploaded.length} media file(s).`, "success");
    } catch (err) {
      addToast(err.message || "Media upload failed.", "error");
    } finally {
      setUploading(false);
      setProgressText("");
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
        // Non-blocking cleanup
      }
    }
  }

  const acceptAttr = allowVideo
    ? "image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
    : "image/jpeg,image/png,image/webp";

  return (
    <div className="admin-uploader">
      <div className="admin-uploader-controls">
        <input
          ref={inputRef}
          type="file"
          accept={acceptAttr}
          multiple={multiple}
          onChange={handleFileSelect}
          disabled={uploading}
        />
        {uploading && <span className="admin-muted">{progressText}</span>}
      </div>

      {images.length > 0 && (
        <div className="admin-image-grid">
          {images.map((img, idx) => (
            <div className="admin-image-thumb" key={`${img.publicId || img.url}-${idx}`}>
              {isVideoMedia(img) ? (
                <video src={img.url} muted playsInline controls />
              ) : (
                <img src={img.url} alt={`Upload ${idx + 1}`} loading="lazy" />
              )}
              <button
                type="button"
                className="admin-thumb-remove"
                onClick={() => handleRemove(idx)}
                aria-label="Remove media"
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
