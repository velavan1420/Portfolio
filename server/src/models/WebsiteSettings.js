import mongoose from "mongoose";

const websiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "primary", unique: true },
    brandName: { type: String, default: "Velavan Websites", trim: true },
    tagline: { type: String, default: "BUILD • DESIGN • GROW", trim: true },
    headline: {
      type: String,
      default: "Turning Your Ideas Into Powerful Websites.",
      trim: true
    },
    contactEmail: { type: String, default: "velavan1420@gmail.com", trim: true },
    contactPhone: { type: String, default: "", trim: true },
    footerText: { type: String, default: "Velavan Websites. All rights reserved.", trim: true },
    seoTitle: {
      type: String,
      default: "Velavan Websites | Web Development & Digital Solutions Agency",
      trim: true
    },
    seoDescription: {
      type: String,
      default:
        "Velavan Websites — Web Development & Digital Solutions Agency. BUILD • DESIGN • GROW.",
      trim: true
    },
    socialLinks: {
      linkedin: { type: String, default: "" },
      instagram: { type: String, default: "" },
      github: { type: String, default: "" }
    }
  },
  { timestamps: true }
);

export default mongoose.model("WebsiteSettings", websiteSettingsSchema);
