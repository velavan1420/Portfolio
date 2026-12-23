import { Router } from "express";
import { body } from "express-validator";
import Service from "../models/Service.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { verifyCsrf } from "../middleware/csrf.js";
import { handleValidation } from "../middleware/validate.js";
import { logAudit } from "../utils/audit.js";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  try {
    const items = await Service.find({ deletedAt: null }).sort({ displayOrder: 1 }).lean();
    return res.json({ items });
  } catch (_err) {
    return res.status(500).json({ message: "Failed to fetch services." });
  }
});

router.post(
  "/",
  requireAuth,
  verifyCsrf,
  [
    body("title").trim().notEmpty().withMessage("Service title is required."),
    body("description").trim().notEmpty().withMessage("Service description is required.")
  ],
  handleValidation,
  async (req, res) => {
    try {
      const item = await Service.create(req.body);
      await logAudit(req, { action: "Created Service", entityType: "Service", entityId: item._id });
      return res.status(201).json({ item });
    } catch (_err) {
      return res.status(400).json({ message: "Could not create service." });
    }
  }
);

router.put(
  "/:id",
  requireAuth,
  verifyCsrf,
  [body("title").trim().notEmpty().withMessage("Service title is required.")],
  handleValidation,
  async (req, res) => {
    try {
      const updates = { ...req.body };
      delete updates._id;
      delete updates.deletedAt;

      const item = await Service.findOneAndUpdate(
        { _id: req.params.id, deletedAt: null },
        updates,
        { new: true, runValidators: true }
      );
      if (!item) return res.status(404).json({ message: "Service not found." });

      await logAudit(req, { action: "Updated Service", entityType: "Service", entityId: item._id });
      return res.json({ item });
    } catch (_err) {
      return res.status(400).json({ message: "Could not update service." });
    }
  }
);

router.delete("/:id", requireAuth, requireRole("owner", "admin"), verifyCsrf, async (req, res) => {
  try {
    const item = await Service.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      { deletedAt: new Date() },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: "Service not found." });

    await logAudit(req, { action: "Deleted Service", entityType: "Service", entityId: item._id });
    return res.json({ message: "Service deleted." });
  } catch (_err) {
    return res.status(400).json({ message: "Could not delete service." });
  }
});

export default router;
