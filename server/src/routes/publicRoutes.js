import { Router } from "express";
import Product from "../models/Product.js";
import Service from "../models/Service.js";
import PortfolioProject from "../models/PortfolioProject.js";
import WebsiteSettings from "../models/WebsiteSettings.js";

const router = Router();

/**
 * Public read-only endpoint returning published products, services, portfolio,
 * and public brand settings. Private client and enquiry records are never exposed.
 */
router.get("/home", async (_req, res) => {
  try {
    const [products, services, portfolio, settings] = await Promise.all([
      Product.find({ status: "published", deletedAt: null })
        .sort({ featured: -1, updatedAt: -1 })
        .lean(),
      Service.find({ status: "published", deletedAt: null }).sort({ displayOrder: 1 }).lean(),
      PortfolioProject.find({ status: "published", deletedAt: null })
        .sort({ featured: -1, updatedAt: -1 })
        .lean(),
      WebsiteSettings.findOne({ key: "primary" }).lean()
    ]);

    return res.json({
      products,
      services,
      portfolio,
      settings
    });
  } catch (_err) {
    return res.status(500).json({ message: "Failed to load public website data." });
  }
});

/**
 * Dedicated public endpoint for the Portfolio page.
 * Returns only published, non-deleted projects created via the Admin Dashboard.
 */
router.get("/portfolio", async (_req, res) => {
  try {
    const items = await PortfolioProject.find({ status: "published", deletedAt: null })
      .sort({ featured: -1, updatedAt: -1 })
      .lean();
    return res.json({ items });
  } catch (_err) {
    return res.status(500).json({ message: "Failed to load portfolio projects." });
  }
});

export default router;
