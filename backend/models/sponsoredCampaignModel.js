import mongoose from 'mongoose';

const sponsoredCampaignSchema = new mongoose.Schema({
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true, index: true },
    sellerCode: { type: String, trim: true, required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'product', required: true, index: true },
    planType: { type: String, enum: ['monthly', 'yearly'], required: true },
    durationMonths: { type: Number, enum: [1, 12], required: true },
    amountPaid: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ['bkash', 'nagad', 'rocket'], required: true },
    paymentNumber: { type: String, trim: true, required: true },
    paymentTransactionId: { type: String, trim: true, required: true },
    status: {
        type: String,
        enum: ['pending', 'active', 'rejected', 'closed'],
        default: 'pending',
        index: true,
    },
    adminNote: { type: String, trim: true, default: '' },
    approvedAt: { type: Date, default: null },
    rejectedAt: { type: Date, default: null },
    closedAt: { type: Date, default: null },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
}, { timestamps: true });

sponsoredCampaignSchema.index({ sellerId: 1, createdAt: -1 });
sponsoredCampaignSchema.index({ productId: 1, status: 1, endDate: 1 });

const SponsoredCampaign = mongoose.models.sponsored_campaign || mongoose.model('sponsored_campaign', sponsoredCampaignSchema);

export default SponsoredCampaign;