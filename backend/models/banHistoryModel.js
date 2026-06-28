import mongoose from 'mongoose';

const banHistorySchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true, index: true },
        action: { type: String, enum: ['ban', 'unban'], required: true },
        source: { type: String, enum: ['admin', 'auto_spam_review', 'auto_fraud_order', 'auto_bot_activity', 'system'], default: 'admin' },
        banType: { type: String, enum: ['temporary', 'permanent'], default: 'temporary' },
        reason: { type: String, default: '' },
        expiresAt: { type: Date, default: null },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    },
    { timestamps: true }
);

banHistorySchema.index({ userId: 1, createdAt: -1 });

const banHistoryModel = mongoose.models.ban_history || mongoose.model('ban_history', banHistorySchema);

export default banHistoryModel;