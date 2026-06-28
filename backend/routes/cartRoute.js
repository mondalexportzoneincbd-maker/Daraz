import express from 'express';
import { 
    addToCart, 
    updateCart, 
    getUserCart,
    getCartSummary,
    clearCart,
    applyFreeShippingToCart,
    checkFreeShippingEligibility
} from '../controllers/cartController.js';
import userAuth from '../middleware/userAuth.js'; // ✅ use same naming everywhere for clarity

const router = express.Router();

// Routes that require user to be authenticated

// ✅ Add item to cart
router.post('/add', userAuth, addToCart);

// ✅ Update item quantity in cart
router.post('/update', userAuth, updateCart);

// ✅ Get user's cart with full details
router.post('/get', userAuth, getUserCart);

// 🆕 NEW: Get cart summary only (for quick updates)
router.get('/summary', userAuth, getCartSummary);

// 🆕 NEW: Clear entire cart
router.delete('/clear', userAuth, clearCart);

// 🆕 NEW: Apply free shipping coupon to cart
router.post('/apply-free-shipping', userAuth, applyFreeShippingToCart);

// 🆕 NEW: Check free shipping eligibility
router.get('/free-shipping/check', userAuth, checkFreeShippingEligibility);

export default router;