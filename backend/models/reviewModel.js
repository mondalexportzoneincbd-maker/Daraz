import mongoose from "mongoose";

const reviewMediaSchema = new mongoose.Schema(
    {
        url: { type: String, required: true },
        type: { type: String, enum: ["image", "video"], required: true },
    },
    { _id: false }
);

const reviewSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "product", required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        comment: { type: String, default: "", maxlength: 2000 },
        profileImage: { type: String, default: "" },
        media: { type: [reviewMediaSchema], default: [] },
        helpfulVotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
        helpfulCount: { type: Number, default: 0 },
        isVerifiedPurchase: { type: Boolean, default: false },
        moderationStatus: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending",
            index: true,
        },
        moderationNote: { type: String, default: "" },
        moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
        moderatedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

reviewSchema.index({ userId: 1, productId: 1 }, { unique: true });
reviewSchema.index({ productId: 1, moderationStatus: 1, createdAt: -1 });

const Review = mongoose.models.review || mongoose.model("review", reviewSchema);
export default Review;