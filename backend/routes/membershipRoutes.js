import express from "express";
import userAuth from "../middleware/userAuth.js";
import adminAuth from "../middleware/adminAuth.js";
import userModel from "../models/userModel.js";
import membershipPurchaseModel from "../models/membershipPurchaseModel.js";
import { sendEmail } from "../config/emailService.js";

const router = express.Router();

export const MEMBERSHIP_PLANS = {
    gold: { label: "Gold Membership", amount: 999, badge: "gold", benefits: ["Gold member badge", "Priority offers", "Bonus loyalty rewards"] },
    platinum: { label: "Platinum Membership", amount: 1999, badge: "platinum", benefits: ["Platinum member badge", "Free shipping perks", "Early access deals"] },
    diamond: { label: "Diamond Membership", amount: 2999, badge: "diamond", benefits: ["Diamond member badge", "Premium support", "Exclusive campaigns"] },
    vip: { label: "VIP Customer", amount: 4999, badge: "vip", benefits: ["VIP customer badge", "Top priority support", "Invitation-only deals"] },
};

const publicPurchaseFields = "plan amount currency orderId transactionId emailId paymentMethod paymentNumber paymentNote previousMembershipBadge reviewType status adminNote reviewedAt createdAt updatedAt";

router.get("/plans", (req, res) => res.json({ success: true, plans: MEMBERSHIP_PLANS }));

router.get("/my-purchases", userAuth, async (req, res) => {
    const purchases = await membershipPurchaseModel.find({ userId: req.userId }).select(publicPurchaseFields).sort({ createdAt: -1 });
    res.json({ success: true, purchases });
});

router.post("/purchase", userAuth, async (req, res) => {
    try {
        const { plan, paymentMethod = "manual", paymentNumber = "", transactionId = "", emailId = "", orderId = "", paymentNote = "" } = req.body || {};
        const selectedPlan = MEMBERSHIP_PLANS[String(plan || "").toLowerCase()];
        if (!selectedPlan) return res.status(400).json({ success: false, message: "Invalid membership plan" });

        const requiredFields = { paymentNumber, transactionId, emailId, orderId };
        const missingFields = Object.entries(requiredFields)
            .filter(([, value]) => !String(value || "").trim())
            .map(([key]) => key);
        if (missingFields.length > 0) {
            return res.status(400).json({ success: false, message: `Missing required payment details: ${missingFields.join(", ")}` });
        }

        const normalizedOrderId = String(orderId).trim();
         const normalizedTransactionId = String(transactionId).trim();
        const duplicateOrder = await membershipPurchaseModel.findOne({ orderId: normalizedOrderId });
        if (duplicateOrder) return res.status(409).json({ success: false, message: "This order ID has already been submitted" });

        const pendingPurchase = await membershipPurchaseModel.findOne({ userId: req.userId, status: "pending" });
        if (pendingPurchase) {
            return res.status(409).json({ success: false, message: "You already have a membership purchase pending admin review" });
        }

        const user = await userModel.findById(req.userId).select("name email customerMembershipBadge role");
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const previousBadge = user.customerMembershipBadge || "";
        const purchase = await membershipPurchaseModel.create({
            userId: user._id,
            plan: selectedPlan.badge,
            amount: selectedPlan.amount,
            orderId: normalizedOrderId,
            transactionId: normalizedTransactionId,
            emailId: String(emailId).trim().toLowerCase(),
            paymentMethod,
            paymentNumber: String(paymentNumber).trim(),
            paymentNote,
            previousMembershipBadge: previousBadge,
            reviewType: previousBadge && previousBadge !== selectedPlan.badge ? "membership_change" : "new_membership",
        });

        if (user.email) {
            await sendEmail({
                to: user.email,
                subject: `Membership purchase received - ${purchase.orderId}`,
                html: `<h2>${selectedPlan.label} purchase received</h2><p>Order ID: <b>${purchase.orderId}</b></p><p>Transaction ID: <b>${purchase.transactionId}</b></p><p>Payment email: <b>${purchase.emailId}</b></p><p>Amount: ${purchase.amount} ${purchase.currency}</p><p>Status: Pending admin payment review.</p>`,
            }).catch((error) => console.error("Membership purchase email failed:", error?.message || error));
        }

        res.status(201).json({ success: true, message: "Purchase submitted for admin review", purchase });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get("/admin/purchases", adminAuth, async (req, res) => {
    const { status = "pending", reviewType = "all" } = req.query;
    const query = {};
    if (["pending", "approved", "rejected"].includes(status)) query.status = status;
    if (["new_membership", "membership_change"].includes(reviewType)) query.reviewType = reviewType;
    const purchases = await membershipPurchaseModel.find(query).populate("userId", "name email role customerBadge customerMembershipBadge deliveredOrdersCount").populate("reviewedBy", "name email").sort({ createdAt: -1 });
    res.json({ success: true, purchases });
});

router.put("/admin/purchases/:id/review", adminAuth, async (req, res) => {
    try {
        const { status, adminNote = "" } = req.body || {};
        if (!["approved", "rejected"].includes(status)) return res.status(400).json({ success: false, message: "Invalid status" });
        const purchase = await membershipPurchaseModel.findById(req.params.id);
        if (!purchase) return res.status(404).json({ success: false, message: "Purchase not found" });
        purchase.status = status;
        purchase.adminNote = adminNote;
        purchase.reviewedAt = new Date();
        purchase.reviewedBy = req.user?._id || null;
        await purchase.save();
        if (status === "approved") {
            await userModel.findByIdAndUpdate(purchase.userId, { customerMembershipBadge: purchase.plan });
        }
        res.json({ success: true, purchase });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;