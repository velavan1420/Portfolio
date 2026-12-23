import { Router } from "express";
import { body } from "express-validator";
import PortfolioProject from "../models/PortfolioProject.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { verifyCsrf } from "../middleware/csrf.js";
import { handleValidation } from "../middleware/validate.js";
import { logAudit } from "../utils/audit.js";

const router = Router();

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
      const updates = { ...req.body };
      delete updates._id;
      delete updates.deletedAt;

      const item = await PortfolioProject.findOneAndUpdate(
        { _id: req.params.id, deletedAt: null },
        updates,
        { new: true, runValidators: true }
      );
      if (!item) return res.status(404).json({ message: "Project not found." });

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
