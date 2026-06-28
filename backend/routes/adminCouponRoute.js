import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import {
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getCoupons,
} from '../controllers/adminCouponController.js';

const router = express.Router();

// Admin-only routes
router.use(adminAuth); // Protecting routes with admin authentication

// Route to get all coupons
router.get("/", getCoupons);

// Route to create a new coupon
router.post("/", createCoupon);

// Route to update an existing coupon
router.put("/:couponId", updateCoupon);

// Route to delete a coupon
router.delete("/:couponId", deleteCoupon);

export default router;
