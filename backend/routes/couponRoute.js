// routes/couponRoute.js
import express from "express";
import { 
  validateCoupon, 
  getPublicCoupons, 
  getPersonalCoupons,
  createLoyaltyCoupon,
  checkActiveFreeShipping,
  getFreeShippingCoupons,
  markCouponAsUsed,
} from "../controllers/couponController.js";
import userAuth from "../middleware/userAuth.js";

const router = express.Router();

// Coupon validation and retrieval
router.post("/validate", userAuth, validateCoupon);
router.get("/public", getPublicCoupons);
router.get("/personal", userAuth, getPersonalCoupons); // Personal coupons endpoint
router.post("/loyalty", userAuth, createLoyaltyCoupon); // Create loyalty coupons

// Free Shipping Endpoints
router.get("/free-shipping/active", userAuth, checkActiveFreeShipping); // Check active free shipping
router.get("/free-shipping/my-coupons", userAuth, getFreeShippingCoupons); // Get user's free shipping coupons
router.post("/free-shipping/mark-used", userAuth, markCouponAsUsed); // Mark coupon as used after order


export default router;