import mongoose from "mongoose";

const badgeRequestSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true, index: true },
    deliveredOrdersAtRequest: { type: Number, required: true, min: 0 },
    milestone: { type: Number, required: true, min: 1, index: true },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
      index: true,
    },
    source: {
      type: String,
      enum: ["automatic_delivery_milestone", "manual"],
      default: "automatic_delivery_milestone",
    },
    rejectionReason: { type: String, default: "" },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

badgeRequestSchema.index(
  { userId: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "Pending" },
  }
);

const badgeRequestModel =
  mongoose.models.badgeRequest || mongoose.model("badgeRequest", badgeRequestSchema);

export default badgeRequestModel;