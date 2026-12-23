import { Router } from "express";
import Product from "../models/Product.js";
import ClientProduct from "../models/ClientProduct.js";
import Service from "../models/Service.js";
import PortfolioProject from "../models/PortfolioProject.js";
import Client from "../models/Client.js";
import Enquiry from "../models/Enquiry.js";
import AuditLog from "../models/AuditLog.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/summary", requireAuth, async (_req, res) => {
  try {
    const [
      products,
      clientProducts,
      services,
      portfolio,
      clients,
      enquiries,
      recentEnquiries,
      recentAudits
    ] = await Promise.all([
      Product.countDocuments({ deletedAt: null }),
      ClientProduct.countDocuments({ deletedAt: null }),
      Service.countDocuments({ deletedAt: null }),
      PortfolioProject.countDocuments({ deletedAt: null }),
      Client.countDocuments({ deletedAt: null }),
      Enquiry.countDocuments({ deletedAt: null }),
      Enquiry.find({ deletedAt: null }).sort({ createdAt: -1 }).limit(5).lean(),
      AuditLog.find().sort({ createdAt: -1 }).limit(6).lean()
    ]);

    return res.json({
      counts: {
        products,
        clientProducts,
        services,
        portfolio,
        clients,
        enquiries
      },
      recentEnquiries,
      recentAudits
    });
  } catch (_err) {
    return res.status(500).json({ message: "Failed to load dashboard summary." });
  }
});

export default router;
