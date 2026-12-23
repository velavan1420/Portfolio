
import { Router } from "express";
import { body } from "express-validator";

import WebsiteSettings from "../models/WebsiteSettings.js";

import {
  requireAuth,
  requireRole
} from "../middleware/auth.js";

import { verifyCsrf } from "../middleware/csrf.js";
import { handleValidation } from "../middleware/validate.js";
import { logAudit } from "../utils/audit.js";

const router = Router();

// Get website settings
router.get("/", requireAuth, async (_req, res) => {
  try {
    let settings = await WebsiteSettings.findOne({
      key: "primary"
    }).lean();

    if (!settings) {
      settings = await WebsiteSettings.create({
        key: "primary"
      });
    }

    return res.json({ settings });
  } catch (error) {
    console.error("Settings loading error:", error.message);

    return res.status(500).json({
      message: "Failed to load website settings."
    });
  }
});

// Update website settings
router.put(
  "/",
  requireAuth,
  requireRole("owner", "admin"),
  verifyCsrf,

  [
    body("brandName")
      .trim()
      .notEmpty()
      .isLength({ max: 120 })
      .withMessage("Valid brand name is required."),

    body("tagline")
      .optional()
      .isString()
      .isLength({ max: 160 }),

    body("headline")
      .optional()
      .isString()
      .isLength({ max: 250 }),

    body("contactEmail")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid contact email is required."),

    body("contactPhone")
      .optional()
      .isString()
      .isLength({ max: 40 }),

    body("footerText")
      .optional()
      .isString()
      .isLength({ max: 250 }),

    body("seoTitle")
      .optional()
      .isString()
      .isLength({ max: 160 }),

    body("seoDescription")
      .optional()
      .isString()
      .isLength({ max: 320 }),

    body("socialLinks")
      .optional()
      .isObject()
      .withMessage("Social links must be an object."),

    body("socialLinks.linkedin")
      .optional()
      .isString()
      .isLength({ max: 500 }),

    body("socialLinks.instagram")
      .optional()
      .isString()
      .isLength({ max: 500 }),

    body("socialLinks.github")
      .optional()
      .isString()
      .isLength({ max: 500 })
  ],

  handleValidation,

  async (req, res) => {
    try {
      const allowedFields = [
        "brandName",
        "tagline",
        "headline",
        "contactEmail",
        "contactPhone",
        "footerText",
        "seoTitle",
        "seoDescription"
      ];

      const updates = {};

      // Only accept explicitly allowed fields
      for (const field of allowedFields) {
        if (Object.hasOwn(req.body, field)) {
          updates[field] = req.body[field];
        }
      }

      // Update only approved social link fields
      if (req.body.socialLinks) {
        const socialFields = [
          "linkedin",
          "instagram",
          "github"
        ];

        for (const field of socialFields) {
          if (Object.hasOwn(req.body.socialLinks, field)) {
            updates[`socialLinks.${field}`] =
              req.body.socialLinks[field];
          }
        }
      }

      const settings = await WebsiteSettings.findOneAndUpdate(
        { key: "primary" },
        { $set: updates },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      );

      await logAudit(req, {
        action: "Updated Website Settings",
        entityType: "WebsiteSettings",
        entityId: settings._id
      });

      return res.json({ settings });

    } catch (error) {
      console.error("Settings update error:", error.message);

      return res.status(500).json({
        message: "Could not update website settings."
      });
    }
  }
);

export default router;
