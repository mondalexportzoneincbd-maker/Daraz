import userModel from '../models/userModel.js';
import productModel from '../models/productModel.js';
import couponModel from '../models/couponModel.js'; // Import coupon model
import logger from '../utils/logger.js';



// ✅ Helper function to check for active free shipping
const checkActiveFreeShipping = async (userId) => {
    try {
        const currentDate = new Date();

        // Find active free shipping coupon
        const freeShippingCoupon = await couponModel.findOne({
            userId: userId,
            couponType: 'free_shipping',
            isActive: true,
            expirationDate: { $gt: currentDate },
            $or: [
                { oncePerUser: false },
                {
                    oncePerUser: true,
                    usersUsed: { $nin: [userId] }
                }
            ]
        }).sort({ expirationDate: 1 }); // Use the one that expires soonest

        if (freeShippingCoupon) {
            return {
                hasFreeShipping: true,
                coupon: freeShippingCoupon,
                type: 'coupon'
            };
        }

        // Check legacy free shipping flag
        const user = await userModel.findById(userId).select('hasFreeShipping');

        if (user?.hasFreeShipping) {
            return {
                hasFreeShipping: true,
                type: 'legacy'
            };
        }

        return {
            hasFreeShipping: false,
            type: 'none'
        };

    } catch (error) {
        logger.error('Error checking free shipping:', error);
        return {
            hasFreeShipping: false,
            type: 'error',
            error: error.message
        };
    }
};

// ✅ Helper function to calculate cart summary with shipping
const calculateCartSummary = async (userId, cartData) => {
    try {
        let subtotal = 0;
        let items = [];
        let itemCount = 0;

        // Get all product IDs from cart
        const productIds = Object.keys(cartData);
        if (productIds.length === 0) {
            return {
                subtotal: 0,
                items: [],
                itemCount: 0,
                shippingCost: 0,
                shippingMethod: "No items in cart",
                freeShippingApplied: false
            };
        }

        // Fetch all products at once for efficiency
        const products = await productModel.find({ _id: { $in: productIds } });

        // Create a map for quick lookup
        const productMap = {};
        products.forEach(product => {
            productMap[product._id.toString()] = product;
        });

        // Calculate subtotal and prepare items
        for (const itemId in cartData) {
            const product = productMap[itemId];
            if (!product) continue;

            for (const sizeKey in cartData[itemId]) {
                for (const colorKey in cartData[itemId][sizeKey]) {
                    const quantity = cartData[itemId][sizeKey][colorKey];
                    const price = product.price || 0;
                    const itemTotal = price * quantity;

                    subtotal += itemTotal;
                    itemCount += quantity;

                    // Add to items array
                    items.push({
                        productId: itemId,
                        product: {
                            _id: product._id,
                            name: product.name,
                            price: product.price,
                            image: product.images?.[0] || product.image,
                            stock: product.stock || 0
                        },
                        size: sizeKey === '_' ? null : sizeKey,
                        color: colorKey === 'Default' ? null : colorKey,
                        quantity,
                        itemTotal
                    });
                }
            }
        }

        // Check for free shipping
        const freeShippingResult = await checkActiveFreeShipping(userId);
        let shippingCost = 0;
        let shippingMethod = "Standard Shipping";
        let freeShippingApplied = false;
        let appliedCoupon = null;

        if (freeShippingResult.hasFreeShipping) {
            if (freeShippingResult.type === 'coupon') {
                // Check minimum purchase if applicable
                const coupon = freeShippingResult.coupon;
                if (coupon.minimumPurchase && subtotal < coupon.minimumPurchase) {
                    shippingCost = subtotal > 50 ? 0 : 5.99; // Default shipping logic
                    shippingMethod = "Standard Shipping";
                } else {
                    shippingCost = 0;
                    shippingMethod = "Free Shipping (Loyalty Reward)";
                    freeShippingApplied = true;
                    appliedCoupon = {
                        code: coupon.code,
                        type: 'free_shipping'
                    };
                }
            } else {
                // Legacy free shipping
                shippingCost = 0;
                shippingMethod = "Free Shipping (Legacy)";
                freeShippingApplied = true;
                appliedCoupon = {
                    code: 'LEGACY_FREE_SHIPPING',
                    type: 'legacy'
                };
            }
        } else if (subtotal > 50) {
            // Free shipping for orders over $50
            shippingCost = 0;
            shippingMethod = "Free Shipping (Over $50)";
        } else {
            // Standard shipping
            shippingCost = 5.99;
            shippingMethod = "Standard Shipping";
        }

        // Calculate tax (example: 8% tax)
        const taxRate = 0.08;
        const tax = subtotal * taxRate;
        const total = subtotal + shippingCost + tax;

        return {
            subtotal: parseFloat(subtotal.toFixed(2)),
            shipping: {
                cost: parseFloat(shippingCost.toFixed(2)),
                method: shippingMethod,
                freeShippingApplied,
                appliedCoupon
            },
            tax: parseFloat(tax.toFixed(2)),
            total: parseFloat(total.toFixed(2)),
            items,
            itemCount,
            freeShipping: freeShippingResult,
            summary: {
                subtotal: `$${subtotal.toFixed(2)}`,
                shipping: shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`,
                tax: `$${tax.toFixed(2)}`,
                total: `$${total.toFixed(2)}`
            }
        };

    } catch (error) {
        logger.error('Error calculating cart summary:', error);
        throw error;
    }
};

// ✅ Add item to cart
export const addToCart = async (req, res) => {
    try {
        const userId = req.userId;
        const { itemId, size, color } = req.body;

        logger.debug('ADD_REQ', { userId, body: req.body });
        // Log detailed validation information
        logger.debug('ADD_REQ_VALIDATION', {
            itemId,
            size,
            color,
            hasItemId: !!itemId,
            hasSize: !!size,
            hasColor: !!color,
            sizeType: typeof size,
            colorType: typeof color
        });

        if (!itemId) {
            return res.status(400).json({ success: false, message: "Missing itemId" });
        }

        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const product = await productModel.findById(itemId);
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });

        // Variant awareness
        const needSize = Array.isArray(product.sizes) && product.sizes.length > 0;
        const needColor = Array.isArray(product.colors) && product.colors.length > 0;

        if (needSize && !size) return res.status(400).json({ success: false, message: "Size is required" });
        if (needColor && !color) return res.status(400).json({ success: false, message: "Color is required" });

        // Additional check for string "undefined" which can happen due to frontend issues
        if (needColor && color === "undefined") return res.status(400).json({ success: false, message: "Color is required" });

        // Normalize keys for cartData
        const sizeKey = needSize ? String(size).trim() : "_";
        const colorKey = needColor ? String(color).trim() : "Default";

        // Coerce stock to number safely
        const stock = Number(product.stock ?? 0);
        if (!Number.isFinite(stock) || stock <= 0) {
            return res.status(400).json({ success: false, message: `Product out of stock (stock=${product.stock})` });
        }

        const cartData = { ...(user.cartData || {}) };
        const currentQty = cartData[itemId]?.[sizeKey]?.[colorKey] || 0;

        logger.debug('ADD_DEBUG', {
            itemId, size, color, sizeKey, colorKey,
            stockRaw: product.stock, stock, currentQty,
        });

        if (currentQty + 1 > stock) {
            return res.status(400).json({
                success: false,
                message: `Product out of stock (inCart=${currentQty}, stock=${stock})`
            });
        }

        // Apply update
        cartData[itemId] ??= {};
        cartData[itemId][sizeKey] ??= {};
        cartData[itemId][sizeKey][colorKey] = currentQty + 1;

        await userModel.findByIdAndUpdate(userId, { cartData }, { new: false });

        // Calculate cart summary with free shipping
        const cartSummary = await calculateCartSummary(userId, cartData);

        res.json({
            success: true,
            message: "Added to cart",
            cartData,
            summary: cartSummary
        });
    } catch (error) {
        logger.error('Add to cart error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};


// ✅ Update item quantity in cart
export const updateCart = async (req, res) => {
    try {
        const userId = req.userId;
        const { itemId, size, color, quantity } = req.body;

        logger.debug('UPDATE_REQ', { userId, body: req.body });
        // Log detailed validation information
        logger.debug('UPDATE_REQ_VALIDATION', {
            userId,
            itemId,
            size,
            color,
            quantity,
            hasItemId: !!itemId,
            hasSize: !!size,
            hasColor: !!color,
            hasQuantity: quantity !== undefined,
            sizeType: typeof size,
            colorType: typeof color,
            quantityType: typeof quantity
        });

        if (!itemId) return res.status(400).json({ success: false, message: "Missing itemId" });
        if (quantity === undefined) return res.status(400).json({ success: false, message: "Missing quantity" });

        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const product = await productModel.findById(itemId);
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });

        const needSize = Array.isArray(product.sizes) && product.sizes.length > 0;
        const needColor = Array.isArray(product.colors) && product.colors.length > 0;

        if (needSize && !size) return res.status(400).json({ success: false, message: "Size is required" });
        if (needColor && !color) return res.status(400).json({ success: false, message: "Color is required" });

        // Additional check for string "undefined" which can happen due to frontend issues
        if (needColor && color === "undefined") return res.status(400).json({ success: false, message: "Color is required" });

        const sizeKey = needSize ? String(size).trim() : "_";
        const colorKey = needColor ? String(color).trim() : "Default";

        const stock = Number(product.stock ?? 0);
        if (!Number.isFinite(stock) || stock <= 0) {
            return res.status(400).json({ success: false, message: `Product out of stock (stock=${product.stock})` });
        }

        const cartData = { ...(user.cartData || {}) };
        cartData[itemId] ??= {};
        cartData[itemId][sizeKey] ??= {};

        if (quantity <= 0) {
            delete cartData[itemId][sizeKey][colorKey];
            if (Object.keys(cartData[itemId][sizeKey]).length === 0) {
                delete cartData[itemId][sizeKey];
                if (Object.keys(cartData[itemId]).length === 0) delete cartData[itemId];
            }
        } else {
            if (quantity > stock) {
                return res.status(400).json({
                    success: false,
                    message: `Product out of stock (qty=${quantity}, stock=${stock})`
                });
            }
            cartData[itemId][sizeKey][colorKey] = quantity;
        }

        await userModel.findByIdAndUpdate(userId, { cartData }, { new: false });

        // Calculate cart summary with free shipping
        const cartSummary = await calculateCartSummary(userId, cartData);

        res.json({
            success: true,
            message: "Cart updated",
            cartData,
            summary: cartSummary
        });
    } catch (error) {
        logger.error('Update cart error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};


// ✅ Get user's cart with enhanced summary
export const getUserCart = async (req, res) => {
    try {
        const userId = req.userId;

        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const cartData = user.cartData || {};

        // Calculate cart summary with free shipping
        const cartSummary = await calculateCartSummary(userId, cartData);

        res.json({
            success: true,
            cartData,
            summary: cartSummary
        });
    } catch (error) {
        logger.error('Get cart error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ NEW: Get cart summary only (for quick updates)
export const getCartSummary = async (req, res) => {
    try {
        const userId = req.userId;

        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const cartData = user.cartData || {};

        // Calculate cart summary with free shipping
        const cartSummary = await calculateCartSummary(userId, cartData);

        res.json({
            success: true,
            summary: cartSummary
        });
    } catch (error) {
        logger.error('Get cart summary error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ NEW: Clear cart
export const clearCart = async (req, res) => {
    try {
        const userId = req.userId;

        await userModel.findByIdAndUpdate(userId, { cartData: {} }, { new: true });

        res.json({
            success: true,
            message: "Cart cleared",
            cartData: {},
            summary: {
                subtotal: 0,
                shipping: { cost: 0, method: "No items in cart", freeShippingApplied: false },
                tax: 0,
                total: 0,
                items: [],
                itemCount: 0
            }
        });
    } catch (error) {
        logger.error('Clear cart error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ NEW: Apply free shipping coupon to cart
export const applyFreeShippingToCart = async (req, res) => {
    try {
        const userId = req.userId;
        const { couponCode } = req.body;

        if (!couponCode) {
            return res.status(400).json({
                success: false,
                message: "Coupon code is required"
            });
        }

        // Check if coupon exists and is valid
        const coupon = await couponModel.findOne({
            code: couponCode.toLowerCase(),
            userId: userId,
            couponType: 'free_shipping',
            isActive: true
        });

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Valid free shipping coupon not found"
            });
        }

        // Check expiration
        if (coupon.expirationDate && new Date(coupon.expirationDate) < new Date()) {
            return res.status(400).json({
                success: false,
                message: "Free shipping coupon has expired"
            });
        }

        // Check if already used (for one-time use coupons)
        if (coupon.oncePerUser && coupon.usersUsed.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: "This free shipping coupon has already been used"
            });
        }

        // Get user's cart
        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const cartData = user.cartData || {};

        // Calculate cart summary with the applied coupon
        const cartSummary = await calculateCartSummary(userId, cartData);

        res.json({
            success: true,
            message: "Free shipping applied successfully",
            summary: cartSummary,
            coupon: {
                code: coupon.code,
                description: coupon.description,
                expiresAt: coupon.expirationDate
            }
        });
    } catch (error) {
        logger.error('Apply free shipping error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ NEW: Check free shipping eligibility
export const checkFreeShippingEligibility = async (req, res) => {
    try {
        const userId = req.userId;

        // Get user's cart
        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const cartData = user.cartData || {};

        // Calculate subtotal
        let subtotal = 0;
        const productIds = Object.keys(cartData);

        if (productIds.length > 0) {
            const products = await productModel.find({ _id: { $in: productIds } });
            const productMap = {};
            products.forEach(p => productMap[p._id.toString()] = p);

            for (const itemId in cartData) {
                const product = productMap[itemId];
                if (!product) continue;

                for (const sizeKey in cartData[itemId]) {
                    for (const colorKey in cartData[itemId][sizeKey]) {
                        const quantity = cartData[itemId][sizeKey][colorKey];
                        subtotal += (product.price || 0) * quantity;
                    }
                }
            }
        }

        // Check for active free shipping
        const freeShippingResult = await checkActiveFreeShipping(userId);

        // Check for $50+ free shipping
        const qualifiesForOver50 = subtotal > 50;

        // Check if free shipping coupon would apply
        let couponEligibility = null;
        if (freeShippingResult.hasFreeShipping && freeShippingResult.type === 'coupon') {
            const coupon = freeShippingResult.coupon;
            const meetsMinimum = !coupon.minimumPurchase || subtotal >= coupon.minimumPurchase;

            couponEligibility = {
                hasCoupon: true,
                couponCode: coupon.code,
                meetsMinimum,
                minimumPurchase: coupon.minimumPurchase || 0,
                canApply: meetsMinimum && !(coupon.oncePerUser && coupon.usersUsed.includes(userId))
            };
        }

        res.json({
            success: true,
            eligibility: {
                subtotal: parseFloat(subtotal.toFixed(2)),
                qualifiesForOver50,
                freeShipping: freeShippingResult,
                couponEligibility,
                summary: {
                    currentShipping: qualifiesForOver50 ? "FREE (Over $50)" : "$5.99",
                    potentialShipping: freeShippingResult.hasFreeShipping ? "FREE" : (qualifiesForOver50 ? "FREE" : "$5.99"),
                    needsForFreeOver50: Math.max(0, 50 - subtotal)
                }
            }
        });
    } catch (error) {
        logger.error('Check free shipping eligibility error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};