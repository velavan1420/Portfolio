import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true },
    pricingInfo: { type: String, default: "", trim: true },
    icon: { type: String, default: "monitor", trim: true },
    image: {
      type: {
        url: String,
        publicId: String,
        mediaId: { type: mongoose.Schema.Types.ObjectId, ref: "Media" }
      },
      default: null
    },
    displayOrder: { type: Number, default: 0, index: true },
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

export default mongoose.model("Service", serviceSchema);
