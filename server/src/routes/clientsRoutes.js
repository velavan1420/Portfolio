import { Router } from "express";
import { body } from "express-validator";
import Client from "../models/Client.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { verifyCsrf } from "../middleware/csrf.js";
import { handleValidation } from "../middleware/validate.js";
import { logAudit } from "../utils/audit.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const { search } = req.query;
    const filter = { deletedAt: null };
    if (search) {
      filter.$or = [
        { businessName: { $regex: search, $options: "i" } },
        { contactName: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } }
      ];
    }
    const items = await Client.find(filter).sort({ updatedAt: -1 }).lean();
    return res.json({ items });
  } catch (_err) {
    return res.status(500).json({ message: "Failed to fetch clients." });
  }
});

router.post(
  "/",
  requireAuth,
  verifyCsrf,
  [
    body("businessName").trim().notEmpty().withMessage("Business name is required."),
    body("contactName").trim().notEmpty().withMessage("Contact name is required."),
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required."),
    body("category").trim().notEmpty().withMessage("Business category is required.")
  ],
  handleValidation,
  async (req, res) => {
    try {
      const item = await Client.create(req.body);
      await logAudit(req, { action: "Created Client", entityType: "Client", entityId: item._id });
      return res.status(201).json({ item });
    } catch (_err) {
      return res.status(400).json({ message: "Could not create client." });
    }
  }
);

router.put(
  "/:id",
  requireAuth,
  verifyCsrf,
  [
    body("businessName").trim().notEmpty().withMessage("Business name is required."),
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required.")
  ],
  handleValidation,
  async (req, res) => {
    try {
      const updates = { ...req.body };
      delete updates._id;
      delete updates.deletedAt;

      const item = await Client.findOneAndUpdate(
        { _id: req.params.id, deletedAt: null },
        updates,
        { new: true, runValidators: true }
      );
      if (!item) return res.status(404).json({ message: "Client not found." });

      await logAudit(req, { action: "Updated Client", entityType: "Client", entityId: item._id });
      return res.json({ item });
    } catch (_err) {
      return res.status(400).json({ message: "Could not update client." });
    }
  }
);

router.delete("/:id", requireAuth, requireRole("owner", "admin"), verifyCsrf, async (req, res) => {
  try {
    const item = await Client.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      { deletedAt: new Date() },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: "Client not found." });

    await logAudit(req, { action: "Deleted Client", entityType: "Client", entityId: item._id });
    return res.json({ message: "Client deleted." });
  } catch (_err) {
    return res.status(400).json({ message: "Could not delete client." });
  }
});

export default router;
