import mongoose from 'mongoose';

const affiliatePayoutSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true, index: true },
    amount: { type: Number, required: true },
    method: { type: String, enum: ['bank', 'bkash', 'nagad'], required: true },
    accountDetails: { type: String, required: true },
    status: { type: String, enum: ['requested', 'approved', 'rejected'], default: 'requested' },
    note: { type: String, default: '' },
    processedAt: { type: Date, default: null },
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
}, { timestamps: true });

const AffiliatePayout = mongoose.models.affiliate_payout || mongoose.model('affiliate_payout', affiliatePayoutSchema);
export default AffiliatePayout;