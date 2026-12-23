import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true, unique: true },
    originalName: { type: String, default: "" },
    format: { type: String, default: "" },
    resourceType: { type: String, enum: ["image", "video"], default: "image" },
    bytes: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    entityType: {
      type: String,
      enum: ["product", "client_product", "service", "portfolio", "general"],
      default: "general",
      index: true
    },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "AdminUser" }
  },
  { timestamps: true }
);

export default mongoose.model("Media", mediaSchema);
