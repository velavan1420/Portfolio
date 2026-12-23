import { Router } from "express";
import { body } from "express-validator";
import Client from "../models/Client.js";
import ClientProduct from "../models/ClientProduct.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { verifyCsrf } from "../middleware/csrf.js";
import { handleValidation } from "../middleware/validate.js";
import { logAudit } from "../utils/audit.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const { clientId, category, search } = req.query;
    const filter = { deletedAt: null };
    if (clientId) filter.clientId = clientId;
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } }
      ];
    }

    const items = await ClientProduct.find(filter)
      .populate("clientId", "businessName category")
      .sort({ updatedAt: -1 })
      .lean();
    return res.json({ items });
  } catch (_err) {
    return res.status(500).json({ message: "Failed to fetch client products." });
  }
});

router.post(
  "/",
  requireAuth,
  verifyCsrf,
  [
    body("clientId").isMongoId().withMessage("Valid client ID is required."),
    body("name").trim().notEmpty().withMessage("Product name is required."),
    body("category")
      .isIn(["Hardware", "Software"])
      .withMessage("Category must be Hardware or Software."),
    body("price").optional({ values: "falsy" }).isFloat({ min: 0 }).withMessage("Valid price is required.")
  ],
  handleValidation,
  async (req, res) => {
    try {
      const clientExists = await Client.findOne({ _id: req.body.clientId, deletedAt: null });
      if (!clientExists) {
        return res.status(404).json({ message: "Associated client store was not found." });
      }

      const payload = {
        clientId: req.body.clientId,
        name: req.body.name,
        description: req.body.description || "",
        category: req.body.category,
        price: Number(req.body.price || 0),
        images: Array.isArray(req.body.images) ? req.body.images : [],
        status: "published"
      };

      const item = await ClientProduct.create(payload);
      await logAudit(req, {
        action: "Created Client Product",
        entityType: "ClientProduct",
        entityId: item._id
      });
      return res.status(201).json({ item });
    } catch (_err) {
      return res.status(400).json({ message: "Could not create client product." });
    }
  }
);

router.put(
  "/:id",
  requireAuth,
  verifyCsrf,
  [
    body("clientId").isMongoId().withMessage("Valid client ID is required."),
    body("name").trim().notEmpty().withMessage("Product name is required."),
    body("category")
      .isIn(["Hardware", "Software"])
      .withMessage("Category must be Hardware or Software."),
    body("price").optional({ values: "falsy" }).isFloat({ min: 0 }).withMessage("Valid price is required.")
  ],
  handleValidation,
  async (req, res) => {
    try {
      const clientExists = await Client.findOne({ _id: req.body.clientId, deletedAt: null });
      if (!clientExists) {
        return res.status(404).json({ message: "Associated client store was not found." });
      }

      const updates = {
        clientId: req.body.clientId,
        name: req.body.name,
        description: req.body.description || "",
        category: req.body.category,
        price: Number(req.body.price || 0),
        images: Array.isArray(req.body.images) ? req.body.images : []
      };

      const item = await ClientProduct.findOneAndUpdate(
        { _id: req.params.id, deletedAt: null },
        updates,
        { new: true, runValidators: true }
      );
      if (!item) return res.status(404).json({ message: "Client product not found." });

      await logAudit(req, {
        action: "Updated Client Product",
        entityType: "ClientProduct",
        entityId: item._id
      });
      return res.json({ item });
    } catch (_err) {
      return res.status(400).json({ message: "Could not update client product." });
    }
  }
);

router.delete("/:id", requireAuth, requireRole("owner", "admin"), verifyCsrf, async (req, res) => {
  try {
    const item = await ClientProduct.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      { deletedAt: new Date() },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: "Client product not found." });

    await logAudit(req, {
      action: "Deleted Client Product",
      entityType: "ClientProduct",
      entityId: item._id
    });
    return res.json({ message: "Client product deleted." });
  } catch (_err) {
    return res.status(400).json({ message: "Could not delete client product." });
  }
});

export default router;
