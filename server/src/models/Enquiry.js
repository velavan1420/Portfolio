import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "", trim: true, maxlength: 40 },
    service: { type: String, required: true, trim: true, maxlength: 140 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: {
      type: String,
      enum: ["new", "in_progress", "completed"],
      default: "new",
      index: true
    },
    internalNotes: { type: String, default: "", trim: true },
    ipAddress: { type: String, default: "" },
    deletedAt: { type: Date, default: null, index: true }
  },
  { timestamps: true }
);

enquirySchema.index({ name: "text", email: "text", service: "text" });

export default mongoose.model("Enquiry", enquirySchema);
