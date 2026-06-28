import Coupon from "../models/couponModel.js";
import mongoose from "mongoose";
import userModel from "../models/userModel.js";

// @desc    Get user's personal coupons
// @route   GET /api/coupon/personal
// @access  Private
export const getPersonalCoupons = async (req, res) => {
  try {
    const userId = req.userId;
    const currentDate = new Date();

    // Get personal coupons
    const coupons = await Coupon.find({
      userId: userId,
      isActive: true,
      $or: [
        { expirationDate: { $gt: currentDate } },
        { expirationDate: { $exists: false } },
        { expirationDate: null }
      ]
    }).sort({ expirationDate: 1 });

    console.log(`Found ${coupons.length} personal coupons for user ${userId}`);

    res.json({
      success: true,
      coupons,
      count: coupons.length
    });

  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create loyalty coupon
// @route   POST /api/coupon/loyalty
// @access  Private
export const createLoyaltyCoupon = async (req, res) => {
  try {
    const {
      code,
      discount,
      discountType,
      description,
      expirationDate,
      minimumPurchase
    } = req.body;

    // Check if coupon code already exists
    const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (existingCoupon) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code already exists'
      });
    }

    const coupon = new Coupon({
      code: code.toUpperCase(),
      discount,
      discountType: discountType || 'percentage',
      description: description || 'Loyalty Reward Coupon',
      minimumPurchase: minimumPurchase || 0,
      expirationDate: expirationDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isPublic: false,
      isLoyalty: true,
      couponType: 'loyalty',
      userId: req.userId,
      isActive: true,
      oncePerUser: true
    });

    await coupon.save();

    console.log(`✅ Loyalty coupon created: ${coupon.code} for user ${req.userId}`);

    res.status(201).json({
      success: true,
      message: 'Loyalty coupon created successfully',
      coupon
    });

  } catch (error) {
    console.error('❌ Error creating loyalty coupon:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating loyalty coupon'
    });
  }
};

// @desc    Get public coupons
// @route   GET /api/coupon/public
// @access  Public
export const getPublicCoupons = async (req, res) => {
  try {
    const currentDate = new Date();

    const coupons = await Coupon.find({
      isPublic: true,
      isActive: true,
      $or: [
        { expirationDate: { $gt: currentDate } },
        { expirationDate: { $exists: false } },
        { expirationDate: null }
      ]
    })
      .sort({ createdAt: -1 })
      .select('-__v');

    console.log(`Found ${coupons.length} public coupons`);

    res.json({
      success: true,
      coupons,
      count: coupons.length
    });

  } catch (error) {
    console.error('❌ Error fetching public coupons:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching coupons'
    });
  }
};

// @desc    Validate coupon
// @route   POST /api/coupon/validate
// @access  Private
export const validateCoupon = async (req, res) => {
  try {
    const { code } = req.body;
    const userId = req.userId;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required"
      });
    }

    console.log(`Validating coupon: ${code} for user: ${userId}`);

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Invalid coupon code"
      });
    }

    // Check if coupon is active
    if (!coupon.isActive) {
      return res.status(400).json({
        success: false,
        message: "This coupon is no longer active"
      });
    }

    // Check expiration
    if (coupon.expirationDate && new Date(coupon.expirationDate) < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Coupon has expired"
      });
    }

    // Handle free shipping coupons
    if (coupon.couponType === 'free_shipping') {
      // Check if user owns this coupon
      if (coupon.userId && coupon.userId.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: "This free shipping coupon is not available for your account"
        });
      }

      // Check if user already used this coupon
      if (coupon.oncePerUser && coupon.usersUsed.includes(userId)) {
        return res.status(400).json({
          success: false,
          message: "You have already used this free shipping coupon"
        });
      }

      // Check usage limit
      if (coupon.usageLimit > 0 && coupon.usageCount >= coupon.usageLimit) {
        return res.status(400).json({
          success: false,
          message: "Free shipping coupon usage limit reached"
        });
      }

      return res.json({
        success: true,
        discount: coupon.discount,
        discountType: coupon.discountType,
        shippingDiscount: true,
        minimumPurchase: coupon.minimumPurchase || 0,
        message: "Free shipping coupon applied successfully",
        coupon: {
          code: coupon.code,
          description: coupon.description,
          expirationDate: coupon.expirationDate,
          couponType: coupon.couponType
        }
      });
    }

    // For other coupon types
    if ((coupon.userId && coupon.userId.toString() !== userId.toString()) ||
        (coupon.isLoyalty && coupon.userId && coupon.userId.toString() !== userId.toString())) {
      return res.status(403).json({
        success: false,
        message: "This coupon is not available for your account"
      });
    }

    // Check if user already used this coupon
    if (coupon.oncePerUser && coupon.usersUsed.includes(userId)) {
      return res.status(400).json({
        success: false,
        message: "You have already used this coupon"
      });
    }

    // Check usage limit
    if (coupon.usageLimit > 0 && coupon.usageCount >= coupon.usageLimit) {
      return res.status(400).json({
        success: false,
        message: "Coupon usage limit reached"
      });
    }

    console.log(`✅ Coupon validated: ${coupon.code} for user ${userId}`);

    return res.json({
      success: true,
      discount: coupon.discount,
      discountType: coupon.discountType,
      minimumPurchase: coupon.minimumPurchase || 0,
      message: "Coupon applied successfully",
      coupon: {
        code: coupon.code,
        description: coupon.description,
        expirationDate: coupon.expirationDate,
        isLoyalty: coupon.isLoyalty,
        isPublic: coupon.isPublic
      }
    });

  } catch (error) {
    console.error("❌ Error validating coupon:", error);
    res.status(500).json({
      success: false,
      message: "Server error validating coupon"
    });
  }
};

// @desc    Check active free shipping
// @route   GET /api/coupon/free-shipping/active
// @access  Private
export const checkActiveFreeShipping = async (req, res) => {
  try {
    const userId = req.userId;
    const currentDate = new Date();

    console.log(`Checking active free shipping for user: ${userId}`);

    // Find active free shipping coupons
    const activeCoupons = await Coupon.find({
      userId: userId,
      couponType: 'free_shipping',
      isActive: true,
      $or: [
        { expirationDate: { $gt: currentDate } },
        { expirationDate: { $exists: false } },
        { expirationDate: null }
      ]
    })
    .sort({ expirationDate: 1 })
    .select('code expirationDate description discount discountType shippingDiscount minimumPurchase');

    console.log(`Found ${activeCoupons.length} active free shipping coupons for user ${userId}`);
    
    activeCoupons.forEach(coupon => {
      console.log(`  - ${coupon.code} expires: ${coupon.expirationDate}`);
    });

    // Check legacy free shipping flag and enforce points threshold for visibility
    const user = await userModel.findById(userId).select('hasFreeShipping loyaltyPoints');

    const requiredPointsForFreeShipping = 50;
    const userPoints = Number(user?.loyaltyPoints) || 0;

    // Enforce: if user has fewer than required points, do not report any free shipping as active
    let activeCouponsVisible = activeCoupons;
    let hasLegacyFreeShippingVisible = user?.hasFreeShipping || false;
    let eligibleForFreeShipping = userPoints >= requiredPointsForFreeShipping;

    if (!eligibleForFreeShipping) {
      activeCouponsVisible = [];
      hasLegacyFreeShippingVisible = false;
    }

    const result = {
      activeCoupons: activeCouponsVisible,
      hasLegacyFreeShipping: hasLegacyFreeShippingVisible,
      userLoyaltyPoints: userPoints,
      requiredPoints: requiredPointsForFreeShipping,
      eligible: eligibleForFreeShipping,
      count: activeCouponsVisible.length
    };

    console.log(`✅ Free shipping check complete for user ${userId}:`, result);

    res.json({
      success: true,
      ...result
    });

  } catch (error) {
    console.error("❌ Error checking active free shipping:", error);
    res.status(500).json({
      success: false,
      message: "Server error checking free shipping",
      error: error.message
    });
  }
};

// @desc    Get user's free shipping coupons
// @route   GET /api/coupon/free-shipping/my-coupons
// @access  Private
export const getFreeShippingCoupons = async (req, res) => {
  try {
    const userId = req.userId;
    const currentDate = new Date();

    const coupons = await Coupon.find({
      userId: userId,
      couponType: 'free_shipping'
    })
    .sort({ createdAt: -1 })
    .select('code expirationDate isActive description usersUsed usageCount usageLimit');

    // Categorize coupons
    const activeCoupons = coupons.filter(coupon => 
      coupon.isActive && 
      (!coupon.expirationDate || coupon.expirationDate > currentDate) &&
      (!coupon.oncePerUser || !coupon.usersUsed.includes(userId))
    );

    const usedCoupons = coupons.filter(coupon => 
      coupon.oncePerUser && 
      coupon.usersUsed.includes(userId)
    );

    const expiredCoupons = coupons.filter(coupon => 
      (coupon.expirationDate && coupon.expirationDate <= currentDate) ||
      !coupon.isActive
    );

    console.log(`✅ Retrieved ${coupons.length} free shipping coupons for user ${userId}`);

    res.json({
      success: true,
      coupons: {
        active: activeCoupons,
        used: usedCoupons,
        expired: expiredCoupons,
        total: coupons.length
      }
    });

  } catch (error) {
    console.error("❌ Error getting free shipping coupons:", error);
    res.status(500).json({
      success: false,
      message: "Server error getting free shipping coupons"
    });
  }
};

// @desc    Mark coupon as used
// @route   POST /api/coupon/free-shipping/mark-used
// @access  Private
export const markCouponAsUsed = async (req, res) => {
  try {
    const userId = req.userId;
    const { couponCode, orderId } = req.body;

    if (!couponCode) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required"
      });
    }

    const coupon = await Coupon.findOne({
      code: couponCode.toUpperCase(),
      userId: userId,
      couponType: 'free_shipping'
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Free shipping coupon not found"
      });
    }

    // Mark as used
    if (!coupon.usersUsed.includes(userId)) {
      coupon.usersUsed.push(userId);
      coupon.usageCount += 1;
      
      if (coupon.oncePerUser) {
        coupon.isActive = false;
      }

      coupon.metadata = coupon.metadata || {};
      coupon.metadata.usedInOrder = orderId;
      coupon.metadata.usedAt = new Date();

      await coupon.save();

      console.log(`✅ Free shipping coupon ${coupon.code} marked as used for order ${orderId}`);
    }

    res.json({
      success: true,
      message: "Coupon marked as used successfully"
    });

  } catch (error) {
    console.error("❌ Error marking coupon as used:", error);
    res.status(500).json({
      success: false,
      message: "Server error marking coupon as used"
    });
  }
};

// @desc    Debug endpoint
// @route   GET /api/coupon/debug/user-coupons
// @access  Private
export const debugUserCoupons = async (req, res) => {
  try {
    const userId = req.userId;
    
    console.log(`🔍 DEBUG: Checking all coupons for user ${userId}`);
    
    const allUserCoupons = await Coupon.find({
      userId: userId
    }).sort({ createdAt: -1 });
    
    console.log(`Total coupons for user ${userId}: ${allUserCoupons.length}`);
    
    const categories = {
      free_shipping: [],
      loyalty: [],
      other: []
    };
    
    allUserCoupons.forEach(coupon => {
      const couponInfo = {
        code: coupon.code,
        type: coupon.couponType,
        isActive: coupon.isActive,
        expires: coupon.expirationDate,
        created: coupon.createdAt
      };
      
      if (coupon.couponType === 'free_shipping') {
        categories.free_shipping.push(couponInfo);
      } else if (coupon.couponType === 'loyalty') {
        categories.loyalty.push(couponInfo);
      } else {
        categories.other.push(couponInfo);
      }
    });
    
    const user = await userModel.findById(userId).select('email loyaltyPoints hasFreeShipping');
    
    res.json({
      success: true,
      user: {
        email: user.email,
        loyaltyPoints: user.loyaltyPoints,
        hasFreeShipping: user.hasFreeShipping
      },
      coupons: {
        total: allUserCoupons.length,
        byType: categories
      }
    });
    
  } catch (error) {
    console.error("❌ Debug error:", error);
    res.status(500).json({
      success: false,
      message: "Debug error",
      error: error.message
    });
  }
};