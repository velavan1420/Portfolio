import mongoose from "mongoose";

const mediaRefSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    mediaId: { type: mongoose.Schema.Types.ObjectId, ref: "Media" },
    resourceType: { type: String, enum: ["image", "video"], default: "image" }
  },
  { _id: false }
);

const clientProductSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
      index: true
    },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, default: "", trim: true },
    category: { type: String, required: true, trim: true, index: true },
    price: { type: Number, default: 0, min: 0 },
    images: { type: [mediaRefSchema], default: [] },
    availability: {
      type: String,
      enum: ["in_stock", "out_of_stock"],
      default: "in_stock"
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
      index: true
    },
    deletedAt: { type: Date, default: null, index: true }
  },
  { timestamps: true }
);

clientProductSchema.index({ clientId: 1, category: 1 });

export default mongoose.model("ClientProduct", clientProductSchema);
