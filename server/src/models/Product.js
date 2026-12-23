import mongoose from "mongoose";

const imageRefSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    mediaId: { type: mongoose.Schema.Types.ObjectId, ref: "Media" }
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    specifications: { type: String, default: "", trim: true },
    category: { type: String, required: true, trim: true, index: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: null, min: 0 },
    images: { type: [imageRefSchema], default: [] },
    stock: { type: Number, default: 0, min: 0 },
    availability: {
      type: String,
      enum: ["in_stock", "out_of_stock", "preorder"],
      default: "in_stock"
    },
    sku: { type: String, required: true, unique: true, trim: true },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true
    },
    featured: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null, index: true }
  },
  { timestamps: true }
);

productSchema.index({ name: "text", sku: "text", category: "text" });

export default mongoose.model("Product", productSchema);
