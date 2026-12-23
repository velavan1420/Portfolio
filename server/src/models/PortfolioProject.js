import mongoose from "mongoose";

const imageRefSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    mediaId: { type: mongoose.Schema.Types.ObjectId, ref: "Media" }
  },
  { _id: false }
);

const portfolioProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    label: {
      type: String,
      enum: ["Demo Project", "Concept Design", "Completed Client Project"],
      default: "Demo Project"
    },
    technologies: { type: [String], default: [] },
    projectUrl: { type: String, default: "", trim: true },
    githubUrl: { type: String, default: "", trim: true },
    screenshots: { type: [imageRefSchema], default: [] },
    featured: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ["published", "hidden"],
      default: "published",
      index: true
    },
    deletedAt: { type: Date, default: null, index: true }
  },
  { timestamps: true }
);

export default mongoose.model("PortfolioProject", portfolioProjectSchema);
