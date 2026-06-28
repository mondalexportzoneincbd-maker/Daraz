import mongoose from "mongoose";

const sellerDeletionLogSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            default: null,
        },
        reason: {
            type: String,
            default: "self_deleted",
        },
        deletedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);

sellerDeletionLogSchema.index({ email: 1 }, { unique: true });

const SellerDeletionLog =
    mongoose.models.seller_deletion_log ||
    mongoose.model("seller_deletion_log", sellerDeletionLogSchema);

export default SellerDeletionLog;