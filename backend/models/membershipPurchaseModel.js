import mongoose from "mongoose";

const membershipPurchaseSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true, index: true },
    plan: { type: String, enum: ["gold", "platinum", "diamond", "vip"], required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "BDT" },
    orderId: { type: String, required: true, unique: true },
    transactionId: { type: String, required: true },
    emailId: { type: String, required: true, trim: true, lowercase: true },
    paymentMethod: { type: String, default: "manual" },
    paymentNumber: { type: String, default: "" },
    paymentNote: { type: String, default: "" },
    previousMembershipBadge: { type: String, default: "" },
    reviewType: { type: String, enum: ["new_membership", "membership_change"], default: "new_membership", index: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    adminNote: { type: String, default: "" },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    reviewedAt: { type: Date, default: null },
}, { timestamps: true });

const membershipPurchaseModel = mongoose.models.membershipPurchase || mongoose.model("membershipPurchase", membershipPurchaseSchema);
export default membershipPurchaseModel;