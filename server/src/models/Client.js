import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
  {
    businessName: { type: String, required: true, trim: true, maxlength: 160 },
    contactName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "", trim: true, maxlength: 40 },
    category: { type: String, required: true, trim: true, index: true },
    active: { type: Boolean, default: true, index: true },
    notes: { type: String, default: "", trim: true },
    deletedAt: { type: Date, default: null, index: true }
  },
  { timestamps: true }
);

clientSchema.index({ businessName: "text", contactName: "text", category: "text" });

export default mongoose.model("Client", clientSchema);
