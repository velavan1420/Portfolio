import { Router } from "express";
import rateLimit from "express-rate-limit";
import { body } from "express-validator";
import Enquiry from "../models/Enquiry.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { verifyCsrf } from "../middleware/csrf.js";
import { handleValidation } from "../middleware/validate.js";
import { logAudit } from "../utils/audit.js";
import { sendEnquiryNotification } from "../utils/mailer.js";

const router = Router();

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many enquiries sent. Please try again later." }
});

// Public endpoint for website contact form
router.post(
  "/",
  enquiryLimiter,
  [
    body("name").trim().isLength({ min: 2, max: 120 }).withMessage("Name is required."),
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required."),
    body("phone").optional({ values: "falsy" }).trim().isLength({ max: 40 }),
    body("service").trim().notEmpty().withMessage("Service selection is required."),
    body("message")
      .trim()
      .isLength({ min: 10, max: 3000 })
      .withMessage("Project details must be at least 10 characters.")
  ],
  handleValidation,
  async (req, res) => {
    try {
      // Honeypot check for automated spam bots
      if (req.body.website && req.body.website.trim().length > 0) {
        return res.status(200).json({ message: "Enquiry received." });
      }

      const enquiry = await Enquiry.create({
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone || "",
        service: req.body.service,
        message: req.body.message,
        ipAddress: req.ip || ""
      });

      try {
        await sendEnquiryNotification(enquiry);
      } catch (mailErr) {
        console.error("Enquiry saved, but notification email failed:", mailErr.message);
      }

      return res.status(201).json({
        message: "Your enquiry has been submitted successfully. We will contact you soon.",
        id: enquiry._id
      });
    } catch (_err) {
      return res.status(500).json({ message: "Failed to save enquiry." });
    }
  }
);

router.get("/", requireAuth, async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = { deletedAt: null };
    if (status && ["new", "in_progress", "completed"].includes(status)) {
      filter.status = status;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { service: { $regex: search, $options: "i" } }
      ];
    }

    const items = await Enquiry.find(filter).sort({ createdAt: -1 }).lean();
    return res.json({ items });
  } catch (_err) {
    return res.status(500).json({ message: "Failed to fetch enquiries." });
  }
});

router.put(
  "/:id",
  requireAuth,
  verifyCsrf,
  [body("status").isIn(["new", "in_progress", "completed"]).withMessage("Invalid status.")],
  handleValidation,
  async (req, res) => {
    try {
      const item = await Enquiry.findOneAndUpdate(
        { _id: req.params.id, deletedAt: null },
        {
          status: req.body.status,
          internalNotes: req.body.internalNotes || ""
        },
        { new: true, runValidators: true }
      );
      if (!item) return res.status(404).json({ message: "Enquiry not found." });

      await logAudit(req, { action: "Updated Enquiry", entityType: "Enquiry", entityId: item._id });
      return res.json({ item });
    } catch (_err) {
      return res.status(400).json({ message: "Could not update enquiry." });
    }
  }
);

router.delete("/:id", requireAuth, requireRole("owner", "admin"), verifyCsrf, async (req, res) => {
  try {
    const item = await Enquiry.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      { deletedAt: new Date() },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: "Enquiry not found." });

    await logAudit(req, { action: "Deleted Enquiry", entityType: "Enquiry", entityId: item._id });
    return res.json({ message: "Enquiry deleted." });
  } catch (_err) {
    return res.status(400).json({ message: "Could not delete enquiry." });
  }
});

export default router;
