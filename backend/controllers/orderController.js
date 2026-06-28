import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";
import couponModel from "../models/couponModel.js";
import sellerModel from "../models/Seller.js";
import loginHistoryModel from "../models/loginHistoryModel.js";
import { sendEmail } from "../config/emailService.js";
import emailWrapper from "../config/emailLayout.js";
import generateInvoice from "../utils/invoiceGenerator.js";
import updateMembershipTier from "../utils/membership.js";
import { syncBadgeRequestFromDeliveredOrders } from "../utils/badgeVerification.js";
import { createInAppNotification } from "../utils/notificationService.js";
import AffiliateCommission from "../models/AffiliateCommission.js";
import { applyUserBan } from "../services/moderationService.js";
const LOW_STOCK_THRESHOLD = parseInt(process.env.LOW_STOCK_THRESHOLD || '5');

const AFFILIATE_COMMISSION_RATE = Number(process.env.AFFILIATE_COMMISSION_RATE || 0.05);

const SUPPORTED_ORDER_PAYMENT_METHODS = new Set([
    'COD',
    'WALLET',
    'BKASH',
    'NAGAD',
    'ROKET',
    'VISA',
    'MASTERCARD',
    'AMEX',
]);
const ORDER_ID_PATTERN = /^OG-\d{5}$/i;

const ensureOrderHasPublicId = async (order) => {
    if (!order || order.orderId) return order;
    await order.validate();
    await order.save();
    return order;
};

const findOrderByIdentifier = async (identifier, filter = {}) => {
    const value = String(identifier || '').trim();
    if (!value) return null;

    if (ORDER_ID_PATTERN.test(value)) {
        const order = await orderModel.findOne({ ...filter, orderId: value.toUpperCase() });
        return ensureOrderHasPublicId(order);
    }

    if (value.match(/^[0-9a-fA-F]{24}$/)) {
        const order = await orderModel.findOne({ ...filter, _id: value });
        return ensureOrderHasPublicId(order);
    }

    return null;
};


const settleAffiliateCommissionForDelivered = async (order) => {
    if (!order || order.affiliateCommissionProcessed || !isDeliveredStatus(order.status)) return;

    const buyer = await userModel.findById(order.userId).select('_id referredBy affiliateStats');
    if (!buyer?.referredBy) return;

    const referrer = await userModel.findById(buyer.referredBy).select('_id affiliateStats');
    if (!referrer) return;

    const existing = await AffiliateCommission.findOne({ referrerId: referrer._id, orderId: order._id });
    if (existing) {
        order.affiliateCommissionProcessed = true;
        await order.save();
        return;
    }

    const orderAmount = Number(order.amount || 0);
    if (orderAmount <= 0) return;

    const commissionAmount = Number((orderAmount * AFFILIATE_COMMISSION_RATE).toFixed(2));
    if (commissionAmount <= 0) return;

    await AffiliateCommission.create({
        referrerId: referrer._id,
        referredUserId: buyer._id,
        orderId: order._id,
        orderAmount,
        commissionRate: AFFILIATE_COMMISSION_RATE,
        commissionAmount,
        status: 'approved',
        approvedAt: new Date(),
    });

    referrer.affiliateStats = referrer.affiliateStats || {};
    referrer.affiliateStats.conversions = Number(referrer.affiliateStats.conversions || 0) + 1;
    referrer.affiliateStats.totalCommission = Number((Number(referrer.affiliateStats.totalCommission || 0) + commissionAmount).toFixed(2));
    referrer.affiliateStats.availableCommission = Number((Number(referrer.affiliateStats.availableCommission || 0) + commissionAmount).toFixed(2));

    await referrer.save();

    order.affiliateCommissionProcessed = true;
    await order.save();
};


const getClientIp = (req) => {
    const forwarded = req.headers['x-forwarded-for'];
    const realIp = req.headers['x-real-ip'];
    const source = (forwarded || realIp || req.ip || '').toString();
    return source.split(',')[0].trim() || 'unknown';
};

const evaluateFraudSignals = async ({ userId, amount = 0, items = [], ipAddress = '' }) => {
    const reasons = [];
    let score = 0;

    const recentWindowStart = Date.now() - (30 * 60 * 1000);
    const recentOrders = await orderModel.find({
        userId,
        date: { $gte: recentWindowStart },
    }).select('_id amount');

    if (recentOrders.length >= 3) {
        score += 30;
        reasons.push(`High order velocity: ${recentOrders.length} orders in the last 30 minutes.`);
    }

    if (Number(amount || 0) >= 50000) {
        score += 25;
        reasons.push(`Unusually high order amount: ${Number(amount).toFixed(2)}.`);
    }

    const itemQuantity = (items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    if (itemQuantity >= 10) {
        score += 15;
        reasons.push(`Large basket size: ${itemQuantity} units.`);
    }

    if (ipAddress && ipAddress !== 'unknown') {
        const matchingUsers = await userModel.find({ 'loginHistory.ip': ipAddress }).select('_id');
        const uniqueUserIds = new Set(matchingUsers.map((u) => String(u._id)));

        const loginHistoryMatches = await loginHistoryModel.find({ ip: ipAddress }).select('userId');
        loginHistoryMatches.forEach((entry) => uniqueUserIds.add(String(entry.userId)));

        if (uniqueUserIds.size >= 3) {
            score += 40;
            reasons.push(`Multiple-account signal: ${uniqueUserIds.size} accounts have used IP ${ipAddress}.`);
        } else if (uniqueUserIds.size === 2) {
            score += 20;
            reasons.push(`Shared IP signal: 2 accounts have used IP ${ipAddress}.`);
        }
    }

    let level = 'LOW';
    if (score >= 70) level = 'HIGH';
    else if (score >= 35) level = 'MEDIUM';

    return {
        flagged: score >= 35,
        score,
        level,
        reasons,
        reviewedByAdmin: false,
    };
};


const normalizeStatus = (status = '') => String(status).trim().toLowerCase();
const isDeliveredStatus = (status = '') => {
    const normalized = normalizeStatus(status);
    return normalized === 'delivered' || normalized === 'delevered';
};


const ensureStoreWallet = (user) => {
    user.storeWallet = user.storeWallet || {};
    user.storeWallet.balance = Number(user.storeWallet.balance || 0);
    user.storeWallet.promoBalance = Number(user.storeWallet.promoBalance || 0);
    user.storeWallet.refundBalance = Number(user.storeWallet.refundBalance || 0);
    user.storeWallet.totalCredited = Number(user.storeWallet.totalCredited || 0);
    user.storeWallet.totalDebited = Number(user.storeWallet.totalDebited || 0);
    user.storeWalletTransactions = user.storeWalletTransactions || [];
    return user;
};

const debitFromStoreWallet = (user, amount, note, orderId = null) => {
    ensureStoreWallet(user);
    const payable = Math.max(0, Number(amount || 0));
    if (payable <= 0) {
        return { debited: 0, promoUsed: 0, refundUsed: 0 };
    }

    const promoUsed = Math.min(user.storeWallet.promoBalance, payable);
    const remaining = payable - promoUsed;
    const refundUsed = Math.min(user.storeWallet.refundBalance, remaining);
    const debited = promoUsed + refundUsed;

    user.storeWallet.promoBalance -= promoUsed;
    user.storeWallet.refundBalance -= refundUsed;
    user.storeWallet.balance = Math.max(0, user.storeWallet.promoBalance + user.storeWallet.refundBalance);
    user.storeWallet.totalDebited += debited;

    user.storeWalletTransactions.push({
        type: 'wallet_debit',
        amount: debited,
        promoPortion: promoUsed,
        refundPortion: refundUsed,
        balanceAfter: user.storeWallet.balance,
        note,
        orderId,
    });

    return { debited, promoUsed, refundUsed };
};

const creditRefundToStoreWallet = (user, amount, note, orderId = null) => {
    ensureStoreWallet(user);
    const credit = Math.max(0, Number(amount || 0));
    if (credit <= 0) return 0;

    user.storeWallet.refundBalance += credit;
    user.storeWallet.balance = user.storeWallet.promoBalance + user.storeWallet.refundBalance;
    user.storeWallet.totalCredited += credit;
    user.storeWalletTransactions.push({
        type: 'refund_credit',
        amount: credit,
        promoPortion: 0,
        refundPortion: credit,
        balanceAfter: user.storeWallet.balance,
        note,
        orderId,
    });
    return credit;
};



const reserveProductStock = async (items = []) => {
    const quantityByProductId = new Map();

    items.forEach((item) => {
        const productId = String(item.productId);
        quantityByProductId.set(productId, (quantityByProductId.get(productId) || 0) + Number(item.quantity || 0));
    });

    const reservations = [];
    const now = new Date();

    for (const [productId, quantity] of quantityByProductId.entries()) {
        if (quantity <= 0) continue;

        const baseProduct = await productModel.findById(productId).select('isFlashSale flashStart flashEnd soldFlash flashStock');
        const isActiveFlashSale = Boolean(
            baseProduct?.isFlashSale &&
            baseProduct.flashStart &&
            baseProduct.flashEnd &&
            baseProduct.flashStart <= now &&
            baseProduct.flashEnd >= now
        );

        const stockFilter = { _id: productId, stock: { $gte: quantity } };
        const stockUpdate = { $inc: { stock: -quantity } };

        if (isActiveFlashSale) {
            stockFilter.isFlashSale = true;
            stockFilter.flashStart = { $lte: now };
            stockFilter.flashEnd = { $gte: now };
            stockFilter.$expr = { $lte: [{ $add: ['$soldFlash', quantity] }, '$flashStock'] };
            stockUpdate.$inc.soldFlash = quantity;
        }

        const updatedProduct = await productModel.findOneAndUpdate(
            stockFilter,
            stockUpdate,
            { new: true }
        );

        if (!updatedProduct) {
            await restoreReservedStock(reservations);

            return {
                success: false,
                failedProductId: productId,
                reason: isActiveFlashSale ? 'FLASH_STOCK_UNAVAILABLE' : 'STOCK_UNAVAILABLE',
            };
        }

        reservations.push({
            productId,
            quantity,
            isFlashSale: isActiveFlashSale,
            updatedProduct,
        });
    }

    return {
        success: true,
        reservations,
    };
};

const restoreReservedStock = async (reservations = []) => {
    for (const reservation of reservations) {
        const increment = { stock: reservation.quantity };
        if (reservation.isFlashSale) {
            increment.soldFlash = -reservation.quantity;
        }
        await productModel.findByIdAndUpdate(reservation.productId, { $inc: increment });
    }
};

const restoreOrderStockIfCancelled = async (order) => {
    if (!order) return;

    const normalizedStatus = normalizeStatus(order.status);
    const isCancelledOrder = normalizedStatus === 'cancelled' || normalizedStatus === 'canceled';
    if (!isCancelledOrder || order.stockRestored) {
        return;
    }

    const quantityByProductId = new Map();
    (order.items || []).forEach((item) => {
        const productId = String(item.productId || '');
        if (!productId) return;
        quantityByProductId.set(productId, (quantityByProductId.get(productId) || 0) + Number(item.quantity || 0));
    });

    for (const [productId, quantity] of quantityByProductId.entries()) {
        if (quantity <= 0) continue;
        const increment = { stock: quantity };
        const hasFlashSaleItems = (order.items || []).some((item) => String(item.productId || '') === productId && item.isFlashSalePurchase);
        if (hasFlashSaleItems) increment.soldFlash = -quantity;
        await productModel.findByIdAndUpdate(productId, { $inc: increment });
    }

    order.stockRestored = true;
    await order.save();
};
const settleOrderEarningsForDelivered = async (order) => {
    if (!order || !isDeliveredStatus(order.status)) {
        return;
    }

    const settledSellerIds = new Set((order.earningsSettledForSellerIds || []).map((id) => String(id)));
    const productIds = (order.items || []).map((item) => item.productId).filter(Boolean);
    if (productIds.length === 0) {
        return;
    }

    const products = await productModel.find({ _id: { $in: productIds } }).select('_id sellerId');
    const productSellerMap = new Map(products.map((product) => [String(product._id), String(product.sellerId)]));

    const earningBySellerId = new Map();
    (order.items || []).forEach((item) => {
        const sellerId = productSellerMap.get(String(item.productId));
        if (!sellerId || settledSellerIds.has(sellerId)) {
            return;
        }

        const lineAmount = Number(item.price || 0) * Number(item.quantity || 0);
        earningBySellerId.set(sellerId, (earningBySellerId.get(sellerId) || 0) + lineAmount);
    });

    for (const [sellerId, earning] of earningBySellerId.entries()) {
        if (earning > 0) {
            await sellerModel.findByIdAndUpdate(sellerId, { $inc: { totalSales: earning } });
            settledSellerIds.add(sellerId);
        }
    }

    order.earningsSettledForSellerIds = Array.from(settledSellerIds);
    await order.save();
};
// ✅ Place Order (Cash on Delivery)
const placeOrder = async (req, res) => {
    try {
        const { items, amount, address, couponCode, paymentMethod } = req.body;
        const userId = req.userId;
        const user = await userModel.findById(userId);
        let finalAmount = amount;
        const requestedPaymentMethod = String(paymentMethod || 'COD').toUpperCase();
        const normalizedPaymentMethod = requestedPaymentMethod === 'AMERICAN EXPRESS'
            ? 'AMEX'
            : requestedPaymentMethod;
        let appliedCoupon = null;
        const ipAddress = getClientIp(req);

        if (!SUPPORTED_ORDER_PAYMENT_METHODS.has(normalizedPaymentMethod)) {
            return res.status(400).json({ success: false, message: "Invalid payment method selected" });
        }

        const enrichedItems = [];
        const missingProducts = [];

        for (const item of items) {
            const id = item._id || item.productId;
            const product = await productModel.findById(id);

            if (!product) {
                missingProducts.push(id);
                continue; // Skip this item if product doesn't exist
            }

            enrichedItems.push({
                productId: id,
                sellerId: product?.sellerId ? String(product.sellerId) : null,
                name: product.name,
                price: product.isFlashSale && product.flashStart <= new Date() && product.flashEnd >= new Date() && Number(product.soldFlash || 0) < Number(product.flashStock || 0)
                    ? Number(product.discountPrice)
                    : product.price,
                originalPrice: product.price,
                image: product.image,
                size: item.size,
                color: item.color,
                quantity: item.quantity,
                isFlashSalePurchase: product.isFlashSale && product.flashStart <= new Date() && product.flashEnd >= new Date(),
            });
        }

        if (missingProducts.length > 0) {
            if (user) {
                missingProducts.forEach(pid => {
                    delete user.cartData[pid];
                });
                await user.save();
            }
            return res.status(400).json({
                success: false,
                message: 'Some products in your cart were not found and have been removed.',
                removedItems: missingProducts,
            });
        }

        // Apply referral coupon if no couponCode is provided
        if (!couponCode && user?.referralCoupons?.length > 0) {
            const referralCoupon = await couponModel.findOne({
                _id: { $in: user.referralCoupons },
                usersUsed: { $ne: userId },
                $or: [{ expiry: null }, { expiry: { $gt: new Date() } }],
            });

            if (referralCoupon) {
                appliedCoupon = referralCoupon;
                finalAmount =
                    referralCoupon.discountType === "percentage"
                        ? amount - amount * (referralCoupon.discount / 100)
                        : amount - referralCoupon.discount;

                referralCoupon.usersUsed.push(userId);
                await referralCoupon.save();

                user.referralCoupons = user.referralCoupons.filter(
                    (id) => id.toString() !== referralCoupon._id.toString()
                );
                await user.save();
            }
        }

        const fraudAnalysis = await evaluateFraudSignals({
            userId,
            amount: finalAmount,
            items: enrichedItems,
            ipAddress,
        });

        if (fraudAnalysis.flagged && fraudAnalysis.level === 'HIGH') {
            await applyUserBan({
                userId,
                reason: `Automatic moderation: high-risk fraud order detected (${fraudAnalysis.score}).`,
                banType: 'temporary',
                durationHours: 72,
                source: 'auto_fraud_order',
                metadata: {
                    score: fraudAnalysis.score,
                    reasons: fraudAnalysis.reasons,
                },
            });
        }

        const orderData = {
            userId,
            items: enrichedItems,
            address,
            amount: finalAmount,
            couponCode: appliedCoupon ? appliedCoupon.code : couponCode || null,
            paymentMethod: normalizedPaymentMethod,
            payment: normalizedPaymentMethod === 'WALLET',
            ipAddress,
            fraudAnalysis,
            status: "Order Placed",
            statusHistory: [
                {
                    status: "Order Placed",
                    timestamp: Date.now(),
                },
            ],
            date: Date.now(),
        };


        if (normalizedPaymentMethod === 'WALLET') {
            ensureStoreWallet(user);
            if (user.storeWallet.balance < Number(finalAmount || 0)) {
                return res.status(400).json({ success: false, message: 'Insufficient wallet balance' });
            }
            const walletUsage = debitFromStoreWallet(user, finalAmount, 'Wallet payment for order');
            orderData.walletPayment = {
                used: true,
                amount: walletUsage.debited,
                promoUsed: walletUsage.promoUsed,
                refundUsed: walletUsage.refundUsed,
            };
            await user.save();
        }

        const stockReservationResult = await reserveProductStock(enrichedItems);
        if (!stockReservationResult.success) {
            return res.status(409).json({
                success: false,
                message: stockReservationResult.reason === 'FLASH_STOCK_UNAVAILABLE'
                    ? 'Flash sale stock is sold out. Please refresh your cart and try again.'
                    : 'Some products are out of stock. Please refresh your cart and try again.',
                productId: stockReservationResult.failedProductId,
            });
        }

        const newOrder = new orderModel(orderData);
        try {
            await newOrder.save();
        } catch (saveError) {
            await restoreReservedStock(stockReservationResult.reservations);
            throw saveError;
        }

        await createInAppNotification({
            userId,
            type: 'order',
            title: 'Order placed successfully',
            message: `Your order #${newOrder.orderId} has been placed.`,
            link: '/my-orders',
            metadata: { orderId: newOrder._id, status: 'Order Placed' },
        });

        // Determine the coupon actually applied to this order
        const effectiveCouponCode = orderData.couponCode ? orderData.couponCode.toLowerCase() : null;
        let usedCoupon = null;
        if (effectiveCouponCode) {
            usedCoupon = await couponModel.findOne({ code: effectiveCouponCode });
        }

        // Award +10 points unless user used a free shipping coupon (redeemed with points)
        if (!(usedCoupon && usedCoupon.couponType === 'free_shipping')) {
            await userModel.findByIdAndUpdate(
                userId,
                { $inc: { loyaltyPoints: 10 } },
                { new: true }
            );
        } else {
            console.log('Skipping loyalty points award due to free shipping coupon redemption');
        }
        await updateMembershipTier(user);

        for (const reservation of stockReservationResult.reservations) {
            const { updatedProduct } = reservation;

            if (updatedProduct && updatedProduct.stock <= LOW_STOCK_THRESHOLD) {
                try {
                    await sendEmail({
                        from: process.env.SENDER_EMAIL,
                        to: process.env.EMAIL_RECEIVER,
                        subject: `Low Stock Alert: ${updatedProduct.name}`,
                        html: emailWrapper(
                            'Low Stock Alert',
                            `<p>The product <b>${updatedProduct.name}</b> has only <b>${updatedProduct.stock}</b> item(s) left in stock.</p>`
                        ),
                    });
                } catch (err) {
                    console.error('Low stock email failed:', err.message);
                }
            }
        }

        // Mark coupon used if oncePerUser and handle loyalty impacts
        if (usedCoupon) {
            // Deduct 50 points on first use of free shipping coupon
            if (usedCoupon.couponType === 'free_shipping' && !usedCoupon.usersUsed.includes(userId)) {
                await userModel.findByIdAndUpdate(userId, { $inc: { loyaltyPoints: -50 } });
            }

            if (usedCoupon.oncePerUser && !usedCoupon.usersUsed.includes(userId)) {
                usedCoupon.usersUsed.push(userId);
            }

            await usedCoupon.save();
        }

        await userModel.findByIdAndUpdate(userId, { cartData: {} });

        // Send confirmation email
        if (user) {
            const itemsList = enrichedItems
                .map((it) => `<li>${it.name} (${it.size}${it.color ? ' - ' + it.color : ''}) x${it.quantity}</li>`)
                .join("");

            // Send confirmation email without blocking the HTTP response
            sendEmail({
                from: process.env.SENDER_EMAIL,
                to: user.email,
                subject: "🎉 Order Confirmed - Thank You for Your Purchase!",
                html: emailWrapper(
                    "Order Confirmation",
                    `
        <div style="max-width: 600px; margin: 0 auto;">
            <!-- Header -->
            <div style="text-align: center; padding: 20px 0;">
                <h1 style="color: #2563eb; margin: 0; font-size: 28px;">Order Confirmed!</h1>
                <p style="color: #6b7280; margin: 8px 0 0 0;">Thank you for your purchase</p>
            </div>

            <!-- Customer Greeting -->
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h2 style="color: #1e293b; margin: 0 0 12px 0;">Hello ${user.name},</h2>
                <p style="color: #475569; margin: 0; line-height: 1.6;">
                    Your order has been successfully placed and is being processed. 
                    We'll send you a confirmation when your items ship.
                </p>
            </div>

            <!-- Order Summary -->
            <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; margin: 20px 0;">
                <h3 style="color: #1e293b; margin: 0 0 16px 0; font-size: 18px;">📦 Order Summary</h3>
                ${itemsList}
                
                <div style="border-top: 2px solid #e2e8f0; margin: 20px 0; padding-top: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-weight: 600; color: #1e293b; font-size: 18px;">Total Amount:</span>
                        <span style="font-weight: 700; color: #059669; font-size: 20px;">${finalAmount}</span>
                    </div>
                </div>
            </div>

            <!-- Next Steps -->
            <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #0369a1; margin: 0 0 12px 0;">What's Next?</h3>
                <ul style="color: #475569; margin: 0; padding-left: 20px; line-height: 1.6;">
                    <li>You'll receive a shipping confirmation email within 24 hours</li>
                    <li>Track your order using our mobile app</li>
                    <li>Expected delivery: 3-5 business days</li>
                </ul>
            </div>

            <!-- Support -->
            <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 14px;">
                <p style="margin: 0 0 8px 0;">Need help with your order?</p>
                <a href="mailto:mondalexportzone.inc.bd@gmail.com" style="color: #2563eb; text-decoration: none; font-weight: 500;">
                    Contact Our Support Team
                </a>
            </div>
        </div>
        `
                ),
            }).catch(err => console.error('Order confirmation email failed:', err.message));
        }

        return res.status(201).json({
            success: true,
            message: "Order Placed",
            orderId: newOrder.orderId,
            mongoOrderId: newOrder._id,
            discount: (usedCoupon || appliedCoupon)
                ? {
                    code: (usedCoupon || appliedCoupon).code,
                    discount: (usedCoupon || appliedCoupon).discount,
                    discountType: (usedCoupon || appliedCoupon).discountType,
                    finalAmount,
                }
                : null,
            wallet: normalizedPaymentMethod === 'WALLET' ? user.storeWallet : undefined,
        });
    } catch (error) {
        console.error("Order placement failed:", error.message);
        return res.status(500).json({ success: false, message: error.message });
    }
};



// ✅ Placeholder for Bkash
const placeOrderBkash = async (req, res) => {
    req.body = {
        ...req.body,
        paymentMethod: 'BKASH',
    };
    return placeOrder(req, res);
};

// ✅ Placeholder for Nagad
const placeOrderNagad = async (req, res) => {
    req.body = {
        ...req.body,
        paymentMethod: 'NAGAD',
    };
    return placeOrder(req, res);
};

// ✅ Placeholder for Rocket
const placeOrderRoket = async (req, res) => {
    req.body = {
        ...req.body,
        paymentMethod: 'ROKET',
    };
    return placeOrder(req, res);
};

// ✅ Get All Orders (admin)
const allOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({});
        await Promise.all(orders.map((order) => ensureOrderHasPublicId(order)));
        res.json({ success: true, orders });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ✅ FIXED: Get Orders for Logged-in User
const userOrders = async (req, res) => {
    try {
        const userId = req.userId; // ✅ Extracted from token (NOT from body)
        console.log("Fetching orders for user:", userId);

        const orders = await orderModel.find({ userId });
        await Promise.all(orders.map((order) => ensureOrderHasPublicId(order)));
        res.json({ success: true, orders });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ✅ Update Order Status (admin)
const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body;
        const order = await findOrderByIdentifier(orderId);

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        order.status = status;
        order.statusHistory.push({ status, timestamp: Date.now() });
        await order.save();

        await createInAppNotification({
            userId: order.userId,
            type: 'order',
            title: 'Order status updated',
            message: `Your order #${order.orderId || order._id.toString().slice(-6).toUpperCase()} is now ${status}.`,
            link: `/my-orders/${order.orderId || order._id}/track`,
            metadata: { orderId: order._id, status },
        });

        const normalizedStatus = normalizeStatus(status);
        if ((normalizedStatus === 'cancelled' || normalizedStatus === 'returned') && order.walletPayment?.used && !order.walletRefunded) {
            const orderUser = await userModel.findById(order.userId);
            if (orderUser) {
                const refundAmount = Number(order.walletPayment.amount || order.amount || 0);
                creditRefundToStoreWallet(orderUser, refundAmount, `Refund for order ${order._id}`, order._id);
                await orderUser.save();
                order.walletRefunded = true;
                await order.save();
            }
        }

        await restoreOrderStockIfCancelled(order);
        await settleOrderEarningsForDelivered(order);
        await settleAffiliateCommissionForDelivered(order);
        await syncBadgeRequestFromDeliveredOrders(order.userId);

        res.json({ success: true, message: "Status Updated" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const orderStats = async (req, res) => {
    try {
        const now = new Date();
        const last30Days = new Date(now);
        last30Days.setDate(now.getDate() - 29);
        const last12Weeks = new Date(now);
        last12Weeks.setDate(now.getDate() - (7 * 11));
        const last12Months = new Date(now.getFullYear(), now.getMonth() - 11, 1);

        const earliest = Math.min(last30Days, last12Weeks, last12Months);

        const orders = await orderModel.find({ date: { $gte: earliest } });

        const daily = {};
        const weekly = {};
        const monthly = {};

        orders.forEach((order) => {
            const date = new Date(order.date);

            if (date >= last30Days) {
                const dayKey = date.toISOString().slice(0, 10);
                daily[dayKey] = (daily[dayKey] || 0) + 1;
            }

            if (date >= last12Weeks) {
                const startOfWeek = new Date(date);
                startOfWeek.setDate(date.getDate() - date.getDay());
                const weekKey = startOfWeek.toISOString().slice(0, 10);
                weekly[weekKey] = (weekly[weekKey] || 0) + 1;
            }

            if (date >= last12Months) {
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                monthly[monthKey] = (monthly[monthKey] || 0) + 1;
            }
        });

        const sortEntries = (obj) => Object.entries(obj)
            .sort(([a], [b]) => new Date(a) - new Date(b))
            .map(([key, count]) => ({ key, count }));

        res.json({
            success: true,
            daily: sortEntries(daily),
            weekly: sortEntries(weekly),
            monthly: sortEntries(monthly),
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const downloadInvoice = async (req, res) => {
    try {
        const { orderId } = req.params;
        const order = await findOrderByIdentifier(orderId);
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

        if (String(order.userId) !== String(req.userId)) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        const user = await userModel.findById(order.userId);
        const pdfBuffer = await generateInvoice(order, user);

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename=invoice-${order.orderId || orderId}.pdf`,
        });
        res.send(pdfBuffer);
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const reorderOrder = async (req, res) => {
    try {
        const { orderId } = req.body;
        const userId = req.userId;
        const previous = await findOrderByIdentifier(orderId, { userId });
        if (!previous) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        if (String(previous.userId) !== String(userId)) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        const items = previous.items.map(i => {
            const obj = {
                _id: i.productId,
                size: i.size,
                quantity: i.quantity,
            };
            if (i.color) obj.color = i.color;
            return obj;
        });

        const reorderReq = {
            ...req,
            body: {
                items,
                amount: previous.amount,
                address: previous.address,
                couponCode: previous.couponCode,
            },
            userId,
        };

        await placeOrder(reorderReq, res);
    } catch (error) {
        console.log('Reorder error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

const submitReturnRequest = async (req, res) => {
    try {
        const { orderId, itemId, name, address, number, quantity, reason } = req.body;
        const userId = req.userId;

        if (!orderId || !itemId || !name || !address || !number || !quantity || !reason) {
            return res.status(400).json({ success: false, message: 'All return fields are required' });
        }
        if (!req.file?.filename) {
            return res.status(400).json({ success: false, message: 'Return image is required' });
        }

        const parsedQuantity = Number(quantity);
        if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
            return res.status(400).json({ success: false, message: 'Quantity must be greater than 0' });
        }

        const order = await findOrderByIdentifier(orderId, { userId });
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        const orderItem = (order.items || []).find((item) => String(item._id) === String(itemId));
        if (!orderItem) {
            return res.status(404).json({ success: false, message: 'Order item not found' });
        }

        if (parsedQuantity > Number(orderItem.quantity || 0)) {
            return res.status(400).json({ success: false, message: 'Return quantity cannot exceed ordered quantity' });
        }

        if (!orderItem.sellerId) {
            return res.status(400).json({ success: false, message: 'Seller not found for this item' });
        }

        const returnRequests = Array.isArray(order.returnRequests) ? order.returnRequests : [];
        const hasExistingRequest = returnRequests.some((entry) => {
            const isSameItem = String(entry.itemId) === String(itemId);
            const status = String(entry.status || '').toLowerCase();
            return isSameItem && status !== 'rejected';
        });
        if (hasExistingRequest) {
            return res.status(400).json({ success: false, message: 'A return request already exists for this item' });
        }

        order.returnRequests.push({
            itemId: String(orderItem._id),
            productId: String(orderItem.productId),
            sellerId: String(orderItem.sellerId),
            name: String(name).trim(),
            address: String(address).trim(),
            number: String(number).trim(),
            quantity: parsedQuantity,
            reason: String(reason).trim(),
            image: `/uploads/${req.file.filename}`,
            status: 'pending',
            createdAt: Date.now(),
        });

        await order.save();
        return res.json({ success: true, message: 'Return request submitted successfully' });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getOrderTimeline = async (req, res) => {
    try {
        const { orderId } = req.params;
        const order = await findOrderByIdentifier(orderId);

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        // Fixing the ObjectId vs String comparison
        if (String(order.userId) !== String(req.userId)) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }
        const timeline = (order.statusHistory || []).map(({ status, timestamp }) => ({
            status,
            date: timestamp,
        }));
        res.json({ success: true, timeline });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Delete Order (user)
// ✅ FIXED Delete Order (user)
// ✅ FIXED Delete Order (user) - HARD DELETE
// ✅ ENHANCED Delete Order (user)
const deleteOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.userId;

        console.log(`🗑️ Delete request for order: ${orderId} by user: ${userId}`);

        const order = await findOrderByIdentifier(orderId);

        if (!order) {
            console.log('❌ Order not found');
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check if the order belongs to the current user
        if (order.userId.toString() !== userId.toString()) {
            console.log('❌ User not authorized to delete this order');
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this order'
            });
        }

        // Check if order can be deleted
        const deletableStatuses = ['delivered', 'cancelled', 'returned'];
        const currentStatus = order.status.toLowerCase();

        console.log(`📊 Order status: ${currentStatus}, Deletable: ${deletableStatuses.includes(currentStatus)}`);

        if (!deletableStatuses.includes(currentStatus)) {
            console.log(`❌ Cannot delete order with status: ${currentStatus}`);
            return res.status(400).json({
                success: false,
                message: `Cannot delete order with status: ${order.status}. Only delivered, cancelled, or returned orders can be deleted.`
            });
        }

        // ✅ HARD DELETE - Remove from database
        const deleteResult = await orderModel.findByIdAndDelete(order._id);

        if (!deleteResult) {
            console.log('❌ Failed to delete order from database');
            return res.status(500).json({
                success: false,
                message: 'Failed to delete order from database'
            });
        }

        console.log(`✅ Order ${orderId} successfully deleted from database`);

        res.json({
            success: true,
            message: 'Order deleted successfully',
            deletedOrderId: order.orderId || String(order._id)
        });

    } catch (error) {
        console.error('❌ Delete order error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting order'
        });
    }
};

// ✅ Delete Order (admin - for any order)
const adminDeleteOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const order = await findOrderByIdentifier(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Restore product stock before deleting the order
        for (const item of order.items) {
            await productModel.findByIdAndUpdate(
                item.productId,
                { $inc: { stock: item.quantity } },
                { new: true }
            );
        }

        // Remove loyalty points if they were awarded
        const user = await userModel.findById(order.userId);
        if (user && (order.status.toLowerCase() === 'order placed' || order.status.toLowerCase() === 'processing')) {
            await userModel.findByIdAndUpdate(
                order.userId,
                { $inc: { loyaltyPoints: -10 } },
                { new: true }
            );
        }

        // Delete the order
        await orderModel.findByIdAndDelete(order._id);

        res.json({
            success: true,
            message: 'Order deleted successfully by admin'
        });

    } catch (error) {
        console.error('Admin delete order error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting order'
        });
    }
};


const getFraudDashboard = async (req, res) => {
    try {
        const flaggedOrders = await orderModel.find({ 'fraudAnalysis.flagged': true })
            .sort({ date: -1 })
            .limit(200)
            .lean();

        const groupedByIp = new Map();
        flaggedOrders.forEach((order) => {
            const ip = order.ipAddress || 'unknown';
            if (!groupedByIp.has(ip)) {
                groupedByIp.set(ip, {
                    ipAddress: ip,
                    count: 0,
                    totalAmount: 0,
                    highestScore: 0,
                    levels: { LOW: 0, MEDIUM: 0, HIGH: 0 },
                    orderIds: [],
                    userIds: new Set(),
                });
            }
            const row = groupedByIp.get(ip);
            row.count += 1;
            row.totalAmount += Number(order.amount || 0);
            row.highestScore = Math.max(row.highestScore, Number(order?.fraudAnalysis?.score || 0));
            const level = order?.fraudAnalysis?.level || 'LOW';
            row.levels[level] = (row.levels[level] || 0) + 1;
            row.orderIds.push(String(order._id));
            row.userIds.add(String(order.userId));
        });

        const suspiciousIps = Array.from(groupedByIp.values())
            .filter((item) => item.ipAddress !== 'unknown' && item.userIds.size > 1)
            .map((item) => ({
                ...item,
                linkedUsers: Array.from(item.userIds),
                uniqueAccounts: item.userIds.size,
            }))
            .sort((a, b) => b.highestScore - a.highestScore || b.count - a.count);

        const multipleAccountCandidates = suspiciousIps.filter((item) => item.uniqueAccounts >= 2);

        res.json({
            success: true,
            summary: {
                flaggedOrders: flaggedOrders.length,
                highRiskOrders: flaggedOrders.filter((o) => o?.fraudAnalysis?.level === 'HIGH').length,
                suspiciousIps: suspiciousIps.length,
                multiAccountIps: multipleAccountCandidates.length,
            },
            flaggedOrders,
            suspiciousIps,
            multipleAccountCandidates,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const markFraudReviewStatus = async (req, res) => {
    try {
        const { orderId, reviewedByAdmin } = req.body;
        if (!orderId) {
            return res.status(400).json({ success: false, message: 'orderId is required' });
        }

        const order = await findOrderByIdentifier(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        order.fraudAnalysis = order.fraudAnalysis || {};
        order.fraudAnalysis.reviewedByAdmin = Boolean(reviewedByAdmin);
        await order.save();

        return res.json({ success: true, message: 'Fraud review status updated' });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

export {
    allOrders,
    placeOrder,
    placeOrderBkash,
    placeOrderNagad,
    placeOrderRoket,
    userOrders,
    updateStatus,
    orderStats,
    downloadInvoice,
    reorderOrder,
    submitReturnRequest,
    getOrderTimeline,
    deleteOrder,
    adminDeleteOrder,
    getFraudDashboard,
    markFraudReviewStatus,
};