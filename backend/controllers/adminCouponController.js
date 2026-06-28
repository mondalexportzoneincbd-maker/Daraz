import couponModel from "../models/couponModel.js";

export const createCoupon = async (req, res) => {
    try {
        const {
            code,
            discount,
            expirationDate,
            minimumPurchase,
            oncePerUser,
            discountType,
        } = req.body;

        // Validation: required fields
        if (!code || discount === undefined) {
            return res.status(400).json({ message: "Code and discount are required" });
        }

        // Check for existing coupon (case-insensitive)
        const existingCoupon = await couponModel.findOne({ code: code.toLowerCase() });
        if (existingCoupon) {
            return res.status(400).json({ message: "Coupon code already exists" });
        }

        // Build new coupon safely
        const newCoupon = new couponModel({
            code: code.toLowerCase(),
            discount: Number(discount), // ensure number
            discountType: discountType || "percentage",
            expirationDate: expirationDate ? new Date(expirationDate) : null, // ensure Date
            minimumPurchase: minimumPurchase ? Number(minimumPurchase) : 0,
            oncePerUser: Boolean(oncePerUser),
            usersUsed: [],
        });

        // Save to DB
        await newCoupon.save();

        res.status(201).json({ success: true, coupon: newCoupon });
    } catch (error) {
        console.error("Error creating coupon:", error);

        // Send detailed error for debugging
        res.status(500).json({
            message: "Server error",
            error: error.message,
            stack: error.stack,
        });
    }
};

// Update an existing coupon
export const updateCoupon = async (req, res) => {
    const { couponId } = req.params;
    const { code, discount, expiry, oncePerUser, discountType } = req.body;

    try {
        const coupon = await couponModel.findById(couponId);
        if (!coupon) return res.status(404).json({ message: "Coupon not found" });

        coupon.code = code?.toLowerCase() || coupon.code;
        coupon.discount = discount || coupon.discount;
        coupon.discountType = discountType || coupon.discountType;
        coupon.expiry = expiry || coupon.expiry;
        coupon.oncePerUser = oncePerUser !== undefined ? oncePerUser : coupon.oncePerUser;

        await coupon.save();
        res.json({ success: true, coupon });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// Delete a coupon
export const deleteCoupon = async (req, res) => {
    const { couponId } = req.params;

    try {
        const coupon = await couponModel.findByIdAndDelete(couponId);
        if (!coupon) return res.status(404).json({ message: "Coupon not found" });

        res.json({ success: true, message: "Coupon deleted" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get all coupons
export const getCoupons = async (req, res) => {
    try {
        const coupons = await couponModel.find(); // Find all coupons in the database
        res.json({ success: true, coupons });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};