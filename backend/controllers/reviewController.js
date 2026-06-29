import jwt from "jsonwebtoken";
import reviewModel from "../models/reviewModel.js";
import userModel from "../models/userModel.js";
import orderModel from "../models/orderModel.js";
import { getUserBadges } from "../utils/badgeUtils.js";
import { applyUserBan } from "../services/moderationService.js";

const getOptionalUserId = async (req) => {
    try {
        let token;
        if (req.headers.authorization?.startsWith("Bearer ")) {
            token = req.headers.authorization.split(" ")[1];
        } else if (req.cookies?.token) {
            token = req.cookies.token;
        }
        if (!token) return null;

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.id).select("_id");
        return user?._id?.toString() || null;
    } catch {
        return null;
    }
};

const hasVerifiedPurchase = async (userId, productId) => {
    if (!userId || !productId) return false;
    const order = await orderModel.findOne({
        userId: userId.toString(),
        payment: true,
        status: { $in: ["Order Delivered", "Delivered", "Completed"] },
        "items.productId": productId.toString(),
    }).select("_id");
    return !!order;
};

const formatReview = (r, currentUserId = null) => {
    const obj = r.toObject();
    if (obj.userId) {
        obj.userId.avatar = obj.userId.avatar || obj.userId.profileImage || null;
        const badgeData = getUserBadges(obj.userId);
        obj.userId.badgeFlags = badgeData.flags;
        obj.userId.badges = badgeData.badges;
    }
    obj.isHelpfulByCurrentUser = currentUserId
        ? (obj.helpfulVotes || []).some((id) => id.toString() === currentUserId)
        : false;
    delete obj.helpfulVotes;
    return obj;
};

const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;
        const currentUserId = await getOptionalUserId(req);

        const visibilityFilter = currentUserId
            ? {
                $or: [
                    { moderationStatus: "approved" },
                    { userId: currentUserId },
                ],
            }
            : { moderationStatus: "approved" };

        const reviews = await reviewModel
            .find({ productId, ...visibilityFilter })
            .populate("userId", "name role hasVerifiedBadge verifiedBuyerBadge profileImage avatar deliveredOrdersCount customerBadge customerMembershipBadge")
            .sort({ helpfulCount: -1, createdAt: -1 });

        res.json({
            success: true,
            reviews: reviews.map((review) => formatReview(review, currentUserId)),
        });
    } catch (error) {
        console.error("Error fetching reviews:", error);
        res.status(500).json({ success: false, message: "Failed to load reviews." });
    }
};

const submitReview = async (req, res) => {
    try {
        const { productId, rating, comment = "" } = req.body;
        const userId = req.userId;
        const numericRating = Number(rating);

        if (!userId || !productId || !numericRating) {
            return res.status(400).json({ success: false, message: "Missing required fields." });
        }
        if (numericRating < 1 || numericRating > 5) {
            return res.status(400).json({ success: false, message: "Rating must be between 1 and 5." });
        }

        const uploadedMedia = (req.files || []).map((file) => ({
            url: `/uploads/reviews/${file.filename}`,
            type: file.mimetype.startsWith("video") ? "video" : "image",
        }));

        const verifiedPurchase = await hasVerifiedPurchase(userId, productId);
        let review = await reviewModel.findOne({ userId, productId });

        if (review) {
            review.rating = numericRating;
            review.comment = comment;
            review.isVerifiedPurchase = verifiedPurchase;
            if (uploadedMedia.length > 0) review.media = uploadedMedia;
            review.moderationStatus = "pending";
            review.moderationNote = "";
            review.moderatedAt = null;
            review.moderatedBy = null;
            await review.save();
        } else {
            review = await reviewModel.create({
                userId,
                productId,
                rating: numericRating,
                comment,
                media: uploadedMedia,
                isVerifiedPurchase: verifiedPurchase,
            });
        }

        const user = await userModel.findById(userId);
        if (user) {
            const existing = user.ratedProducts.find((r) => r.productId.toString() === productId);
            if (existing) existing.rating = numericRating;
            else user.ratedProducts.push({ productId, rating: numericRating });
            await user.save();
        }


        const recentReviewsWindowStart = new Date(Date.now() - 10 * 60 * 1000);
        const recentReviewCount = await reviewModel.countDocuments({
            userId,
            createdAt: { $gte: recentReviewsWindowStart },
        });

        if (recentReviewCount >= 6) {
            await applyUserBan({
                userId,
                reason: `Automatic moderation: ${recentReviewCount} review submissions in 10 minutes (spam protection).`,
                banType: 'temporary',
                durationHours: 24,
                source: 'auto_spam_review',
                metadata: { recentReviewCount },
            });
        }

        res.json({
            success: true,
            message: "Review submitted and pending moderation",
            review,
        });
    } catch (error) {
        console.error("Error submitting review:", error);
        res.status(500).json({ success: false, message: "Review submission failed." });
    }
};

const toggleHelpfulVote = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const userId = req.userId;

        const review = await reviewModel.findById(reviewId);
        if (!review) return res.status(404).json({ success: false, message: "Review not found." });
        if (review.userId.toString() === userId) {
            return res.status(400).json({ success: false, message: "You cannot vote your own review." });
        }

        const existingIndex = review.helpfulVotes.findIndex((id) => id.toString() === userId);
        if (existingIndex >= 0) review.helpfulVotes.splice(existingIndex, 1);
        else review.helpfulVotes.push(userId);

        review.helpfulCount = review.helpfulVotes.length;
        await review.save();

        res.json({
            success: true,
            helpfulCount: review.helpfulCount,
            isHelpfulByCurrentUser: existingIndex < 0,
        });
    } catch (error) {
        console.error("Error voting review helpful:", error);
        res.status(500).json({ success: false, message: "Failed to vote review." });
    }
};

const getModerationReviews = async (req, res) => {
    try {
        const { status = "pending" } = req.query;
        const allowedStatuses = ["pending", "approved", "rejected", "all"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid review status filter." });
        }

        const query = status === "all" ? {} : { moderationStatus: status };
        const reviews = await reviewModel
            .find(query)
            .populate("userId", "name email")
            .populate("productId", "name")
            .sort({ createdAt: -1 });
        res.json({ success: true, reviews });
    } catch (error) {
        console.error("Error fetching moderation reviews:", error);
        res.status(500).json({ success: false, message: "Failed to load moderation queue." });
    }
};

const moderateReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const { status, note = "" } = req.body;
        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid moderation status." });
        }

        const review = await reviewModel.findById(reviewId);
        if (!review) return res.status(404).json({ success: false, message: "Review not found." });

        review.moderationStatus = status;
        review.moderationNote = note;
        review.moderatedBy = req.userId;
        review.moderatedAt = new Date();
        await review.save();

        res.json({ success: true, message: `Review ${status}.`, review });
    } catch (error) {
        console.error("Error moderating review:", error);
        res.status(500).json({ success: false, message: "Failed to moderate review." });
    }
};

const deleteReview = async (req, res) => {
    try {
        const { reviewId } = req.params;

        const review = await reviewModel.findById(reviewId);
        if (!review) {
            return res.status(404).json({ success: false, message: "Review not found." });
        }

        if (review.userId.toString() !== req.userId && req.user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Not authorized to delete this review." });
        }

        await review.deleteOne();
        res.json({ success: true, message: "Review deleted." });
    } catch (error) {
        console.error("Error deleting review:", error);
        res.status(500).json({ success: false, message: "Failed to delete review." });
    }
};

export {
    getProductReviews,
    submitReview,
    deleteReview,
    toggleHelpfulVote,
    getModerationReviews,
    moderateReview,
};