import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import badgeRequestModel from "../models/badgeRequestModel.js";
import { sendEmail } from "../config/emailService.js";
import emailWrapper from "../config/emailLayout.js";

const BADGE_DELIVERED_ORDER_THRESHOLD = 10;

const normalizeStatus = (status = "") => String(status).trim().toLowerCase();
const isDeliveredStatus = (status = "") => normalizeStatus(status) === "delivered";

const calculateDeliveredOrdersCount = async (userId) => {
  const orders = await orderModel.find({ userId }).select("status");
  return orders.reduce((count, order) => (isDeliveredStatus(order.status) ? count + 1 : count), 0);
};

const resolveMilestone = (deliveredOrdersCount = 0) =>
  Math.floor(Number(deliveredOrdersCount || 0) / BADGE_DELIVERED_ORDER_THRESHOLD);

const syncBadgeRequestFromDeliveredOrders = async (userId, source = "automatic_delivery_milestone") => {
  const user = await userModel.findById(userId);
  if (!user) {
    return { updated: false, reason: "user_not_found" };
  }

  const deliveredOrdersCount = await calculateDeliveredOrdersCount(userId);
  const milestone = resolveMilestone(deliveredOrdersCount);

  user.deliveredOrdersCount = deliveredOrdersCount;
  user.deliveredProductCount = deliveredOrdersCount; // compatibility for older screens

  const badgeAlreadyApproved = Boolean(user.verifiedBuyerBadge || user.hasVerifiedBadge);
  const pendingRequest = await badgeRequestModel.findOne({ userId: user._id, status: "Pending" });
  const latestRequest = await badgeRequestModel
    .findOne({ userId: user._id })
    .sort({ milestone: -1, createdAt: -1 });

  const canCreateRequest =
    !badgeAlreadyApproved &&
    milestone >= 1 &&
    !pendingRequest &&
    (!latestRequest || latestRequest.milestone < milestone);

  let createdRequest = null;

  if (canCreateRequest) {
    createdRequest = await badgeRequestModel.create({
      userId: user._id,
      deliveredOrdersAtRequest: deliveredOrdersCount,
      milestone,
      status: "Pending",
      source,
    });

    user.verificationRequested = true;
    user.badgeRequestSource = "automatic_delivery_milestone";
    user.badgeRequestedAt = createdRequest.createdAt;
  } else {
    user.verificationRequested = Boolean(pendingRequest);
    if (!pendingRequest) {
      user.badgeRequestSource = null;
      user.badgeRequestedAt = null;
    }
  }

  await user.save();

  if (createdRequest && user.email) {
    sendEmail({
      to: user.email,
      subject: "Verified Buyer Badge Request Submitted Automatically",
      html: emailWrapper(
        "Badge Request Submitted",
        `<p>Hello <strong>${user.name}</strong>,</p>
         <p>You reached <strong>${deliveredOrdersCount}</strong> delivered orders.</p>
         <p>Your <strong>Verified Buyer Badge</strong> request is now pending admin review.</p>`
      ),
    }).catch((error) => console.error("Failed to send automatic badge email to user:", error));
  }

  return {
    updated: true,
    deliveredOrdersCount,
    milestone,
    autoRequested: Boolean(createdRequest),
    requestId: createdRequest?._id || null,
  };
};

export {
  BADGE_DELIVERED_ORDER_THRESHOLD,
  calculateDeliveredOrdersCount,
  syncBadgeRequestFromDeliveredOrders,
};