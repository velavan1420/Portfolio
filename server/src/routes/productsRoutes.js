import { Router } from "express";
import { body } from "express-validator";
import Product from "../models/Product.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { verifyCsrf } from "../middleware/csrf.js";
import { handleValidation } from "../middleware/validate.js";
import { logAudit } from "../utils/audit.js";

const router = Router();

function makeSlug(name, providedSlug) {
  const base = (providedSlug || name || "product")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base}-${Date.now().toString(36).slice(-4)}`;
}

router.get("/", requireAuth, async (req, res) => {
  try {
    const { search, status, category } = req.query;
    const filter = { deletedAt: null };
    if (status && ["draft", "published"].includes(status)) filter.status = status;
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } }
      ];
    }

    const items = await Product.find(filter).sort({ updatedAt: -1 }).lean();
    return res.json({ items });
  } catch (_err) {
    return res.status(500).json({ message: "Failed to fetch products." });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const item = await Product.findOne({ _id: req.params.id, deletedAt: null }).lean();
    if (!item) return res.status(404).json({ message: "Product not found." });
    return res.json({ item });
  } catch (_err) {
    return res.status(404).json({ message: "Product not found." });
  }
});

router.post(
  "/",
  requireAuth,
  verifyCsrf,
  [
    body("name").trim().notEmpty().withMessage("Product name is required."),
    body("description").trim().notEmpty().withMessage("Description is required."),
    body("category").trim().notEmpty().withMessage("Category is required."),
    body("sku").trim().notEmpty().withMessage("SKU is required."),
    body("price").isFloat({ min: 0 }).withMessage("Valid price is required.")
  ],
  handleValidation,
  async (req, res) => {
    try {
      const item = await Product.create({
        ...req.body,
        slug: makeSlug(req.body.name, req.body.slug)
      });
      await logAudit(req, { action: "Created Product", entityType: "Product", entityId: item._id });
      return res.status(201).json({ item });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ message: "A product with this SKU or slug already exists." });
      }
      return res.status(400).json({ message: "Could not create product." });
    }
  }
);

router.put(
  "/:id",
  requireAuth,
  verifyCsrf,
  [
    body("name").trim().notEmpty().withMessage("Product name is required."),
    body("price").isFloat({ min: 0 }).withMessage("Valid price is required.")
  ],
  handleValidation,
  async (req, res) => {
    try {
      const updates = { ...req.body };
      delete updates._id;
      delete updates.deletedAt;

      const item = await Product.findOneAndUpdate(
        { _id: req.params.id, deletedAt: null },
        updates,
        { new: true, runValidators: true }
      );
      if (!item) return res.status(404).json({ message: "Product not found." });

      await logAudit(req, { action: "Updated Product", entityType: "Product", entityId: item._id });
      return res.json({ item });
    } catch (_err) {
      return res.status(400).json({ message: "Could not update product." });
    }
  }
);

router.delete("/:id", requireAuth, requireRole("owner", "admin"), verifyCsrf, async (req, res) => {
  try {
    const item = await Product.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      { deletedAt: new Date() },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: "Product not found." });

    await logAudit(req, { action: "Deleted Product", entityType: "Product", entityId: item._id });
    return res.json({ message: "Product deleted." });
  } catch (_err) {
    return res.status(400).json({ message: "Could not delete product." });
  }
});

export default router;
