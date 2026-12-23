import { Router } from "express";
import multer from "multer";
import Media from "../models/Media.js";
import { cloudinary, configureCloudinary } from "../config/cloudinary.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { verifyCsrf } from "../middleware/csrf.js";
import { logAudit } from "../utils/audit.js";

const router = Router();

const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_VIDEO_MIME = new Set(["video/mp4", "video/webm", "video/quicktime"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME.has(file.mimetype) && !ALLOWED_VIDEO_MIME.has(file.mimetype)) {
      return cb(new Error("Allowed formats: JPG, JPEG, PNG, WEBP images or MP4, WEBM, MOV videos."));
    }
    return cb(null, true);
  }
});

router.get("/", requireAuth, async (req, res) => {
  try {
    const { entityType, search } = req.query;
    const filter = {};
    if (entityType) filter.entityType = entityType;
    if (search) filter.originalName = { $regex: search, $options: "i" };

    const items = await Media.find(filter).sort({ createdAt: -1 }).lean();
    return res.json({ items });
  } catch (_err) {
    return res.status(500).json({ message: "Failed to fetch media." });
  }
});

router.post(
  "/upload",
  requireAuth,
  verifyCsrf,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!configureCloudinary()) {
        return res.status(503).json({
          message: "Cloudinary is not configured on the server. Check environment variables."
        });
      }

      if (!req.file) {
        return res.status(400).json({ message: "No media file provided." });
      }

      const isVideo = ALLOWED_VIDEO_MIME.has(req.file.mimetype);
      if (!isVideo && req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ message: "Image size must not exceed 5 MB." });
      }

      const folder = `velavan-websites/${(req.body.folder || "general").replace(/[^a-z0-9-_]/gi, "")}`;
      const entityType = ["product", "client_product", "service", "portfolio", "general"].includes(
        req.body.entityType
      )
        ? req.body.entityType
        : "general";

      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder, resource_type: isVideo ? "video" : "image" },
          (err, uploaded) => {
            if (err) reject(err);
            else resolve(uploaded);
          }
        );
        stream.end(req.file.buffer);
      });

      const media = await Media.create({
        url: result.secure_url,
        publicId: result.public_id,
        originalName: req.file.originalname,
        format: result.format,
        resourceType: isVideo ? "video" : "image",
        bytes: result.bytes,
        width: result.width || 0,
        height: result.height || 0,
        entityType,
        uploadedBy: req.adminUser._id
      });

      await logAudit(req, { action: "Uploaded Media", entityType: "Media", entityId: media._id });
      return res.status(201).json({ media });
    } catch (err) {
      return res.status(400).json({ message: err.message || "Media upload failed." });
    }
  }
);

router.delete("/:id", requireAuth, requireRole("owner", "admin"), verifyCsrf, async (req, res) => {
  try {
    const media = await Media.findById(req.params.id);
    if (!media) return res.status(404).json({ message: "Media asset not found." });

    if (configureCloudinary() && media.publicId) {
      await cloudinary.uploader
        .destroy(media.publicId, { resource_type: media.resourceType || "image" })
        .catch(() => {});
    }

    await media.deleteOne();
    await logAudit(req, { action: "Deleted Media", entityType: "Media", entityId: media._id });
    return res.json({ message: "Media deleted." });
  } catch (_err) {
    return res.status(400).json({ message: "Could not delete media." });
  }
});

export default router;
