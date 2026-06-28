import mongoose from 'mongoose';

const affiliateCommissionSchema = new mongoose.Schema({
    referrerId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true, index: true },
    referredUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'order', required: true },
    orderAmount: { type: Number, required: true },
    commissionRate: { type: Number, required: true },
    commissionAmount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'approved', 'paid'], default: 'approved' },
    approvedAt: { type: Date, default: Date.now },
    paidAt: { type: Date, default: null },
    payoutId: { type: mongoose.Schema.Types.ObjectId, ref: 'affiliate_payout', default: null },
}, { timestamps: true });

affiliateCommissionSchema.index({ referrerId: 1, orderId: 1 }, { unique: true });

const AffiliateCommission = mongoose.models.affiliate_commission || mongoose.model('affiliate_commission', affiliateCommissionSchema);
export default AffiliateCommission;