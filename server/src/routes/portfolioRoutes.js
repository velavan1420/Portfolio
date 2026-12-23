import { Router } from "express";
import { body } from "express-validator";
import PortfolioProject from "../models/PortfolioProject.js";
import Media from "../models/Media.js";
import { cloudinary, configureCloudinary } from "../config/cloudinary.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { verifyCsrf } from "../middleware/csrf.js";
import { handleValidation } from "../middleware/validate.js";
import { logAudit } from "../utils/audit.js";

const router = Router();

async function cleanupScreenshots(screenshotsToRemove = []) {
  if (!Array.isArray(screenshotsToRemove) || screenshotsToRemove.length === 0) return;

  const hasCloud = configureCloudinary();
  for (const img of screenshotsToRemove) {
    if (hasCloud && img?.publicId) {
      await cloudinary.uploader.destroy(img.publicId).catch(() => {});
    }
    if (img?.mediaId) {
      await Media.findByIdAndDelete(img.mediaId).catch(() => {});
    } else if (img?.publicId) {
      await Media.findOneAndDelete({ publicId: img.publicId }).catch(() => {});
    }
  }
}

router.get("/", requireAuth, async (_req, res) => {
  try {
    const items = await PortfolioProject.find({ deletedAt: null }).sort({ updatedAt: -1 }).lean();
    return res.json({ items });
  } catch (_err) {
    return res.status(500).json({ message: "Failed to fetch portfolio projects." });
  }
});

router.post(
  "/",
  requireAuth,
  verifyCsrf,
  [
    body("title").trim().notEmpty().withMessage("Project title is required."),
    body("description").trim().notEmpty().withMessage("Description is required."),
    body("category").trim().notEmpty().withMessage("Category is required.")
  ],
  handleValidation,
  async (req, res) => {
    try {
      const item = await PortfolioProject.create(req.body);
      await logAudit(req, {
        action: "Created Portfolio Project",
        entityType: "PortfolioProject",
        entityId: item._id
      });
      return res.status(201).json({ item });
    } catch (_err) {
      return res.status(400).json({ message: "Could not create portfolio project." });
    }
  }
);

router.put(
  "/:id",
  requireAuth,
  verifyCsrf,
  [body("title").trim().notEmpty().withMessage("Project title is required.")],
  handleValidation,
  async (req, res) => {
    try {
      const existing = await PortfolioProject.findOne({ _id: req.params.id, deletedAt: null });
      if (!existing) return res.status(404).json({ message: "Project not found." });

      const updates = { ...req.body };
      delete updates._id;
      delete updates.deletedAt;

      const nextPublicIds = new Set(
        (Array.isArray(updates.screenshots) ? updates.screenshots : [])
          .map((s) => s?.publicId)
          .filter(Boolean)
      );
      const removed = (existing.screenshots || []).filter(
        (s) => s?.publicId && !nextPublicIds.has(s.publicId)
      );

      const item = await PortfolioProject.findOneAndUpdate(
        { _id: req.params.id, deletedAt: null },
        updates,
        { new: true, runValidators: true }
      );

      await cleanupScreenshots(removed);

      await logAudit(req, {
        action: "Updated Portfolio Project",
        entityType: "PortfolioProject",
        entityId: item._id
      });
      return res.json({ item });
    } catch (_err) {
      return res.status(400).json({ message: "Could not update project." });
    }
  }
);

router.delete("/:id", requireAuth, requireRole("owner", "admin"), verifyCsrf, async (req, res) => {
  try {
    const item = await PortfolioProject.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      { deletedAt: new Date() },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: "Project not found." });

    await cleanupScreenshots(item.screenshots || []);

    await logAudit(req, {
      action: "Deleted Portfolio Project",
      entityType: "PortfolioProject",
      entityId: item._id
    });
    return res.json({ message: "Project deleted." });
  } catch (_err) {
    return res.status(400).json({ message: "Could not delete project." });
  }
});

export default router;
