import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
    orderId: { type: String, unique: true, index: true },
    userId: { type: String, required: true },
    items: [
        {
            productId: { type: String, required: true },
            sellerId: { type: String, default: null },
            name: { type: String, required: true },
            price: { type: Number, required: true },
            originalPrice: { type: Number, default: null },
            isFlashSalePurchase: { type: Boolean, default: false },
            image: { type: [String], required: true },
            size: { type: String, required: true },
            color: { type: String },
            quantity: { type: Number, required: true }
        }
    ],
    amount: { type: Number, required: true },
    couponCode: { type: String, default: null },
    address: { type: Object, required: true },
    status: { type: String, default: 'Order Placed', required: true },
    statusHistory: [
        {
            status: { type: String, required: true },
            timestamp: { type: Number, default: Date.now }
        }
    ],
    paymentMethod: { type: String, required: true },

    ipAddress: { type: String, default: '' },
    fraudAnalysis: {
        flagged: { type: Boolean, default: false },
        score: { type: Number, default: 0 },
        level: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'LOW' },
        reasons: { type: [String], default: [] },
        reviewedByAdmin: { type: Boolean, default: false },
    },

    walletPayment: {
        used: { type: Boolean, default: false },
        amount: { type: Number, default: 0 },
        promoUsed: { type: Number, default: 0 },
        refundUsed: { type: Number, default: 0 }
    },
    walletRefunded: { type: Boolean, default: false },
    stockRestored: { type: Boolean, default: false },
    payment: { type: Boolean, default: false, required: true },
    date: { type: Number, required: true },
    earningsSettledForSellerIds: {
        type: [String],
        default: []
    },
    returnRequests: [
        {
            itemId: { type: String, required: true },
            productId: { type: String, required: true },
            sellerId: { type: String, required: true },
            name: { type: String, required: true },
            address: { type: String, required: true },
            number: { type: String, required: true },
            quantity: { type: Number, required: true },
            reason: { type: String, required: true },
            image: { type: String, required: true },
            status: { type: String, default: 'pending', required: true },
            createdAt: { type: Number, default: Date.now },
        }
    ],
    affiliateCommissionProcessed: { type: Boolean, default: false },
});

const ORDER_ID_PREFIX = 'OG-';
const ORDER_ID_DIGITS = 5;

const generateOrderIdCandidate = () => {
    const randomNumber = Math.floor(Math.random() * 100000);
    return `${ORDER_ID_PREFIX}${String(randomNumber).padStart(ORDER_ID_DIGITS, '0')}`;
};

orderSchema.pre('validate', async function assignOrderId(next) {
    if (this.orderId) return next();

    for (let attempt = 0; attempt < 10; attempt += 1) {
        const candidate = generateOrderIdCandidate();
        const exists = await mongoose.models.order.exists({ orderId: candidate });
        if (!exists) {
            this.orderId = candidate;
            return next();
        }
    }

    return next(new Error('Unable to generate unique order ID'));
});

const orderModel = mongoose.models.order || mongoose.model('order', orderSchema)
export default orderModel;