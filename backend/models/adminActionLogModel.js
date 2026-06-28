import mongoose from 'mongoose';

const adminActionLogSchema = new mongoose.Schema(
    {
        admin: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        adminEmail: { type: String, default: '' },
        action: { type: String, required: true },
        method: { type: String, required: true },
        path: { type: String, required: true },
        statusCode: { type: Number, required: true },
        ip: { type: String, default: '' },
        userAgent: { type: String, default: '' },
        targetUserId: { type: String, default: '' },
        details: { type: mongoose.Schema.Types.Mixed, default: {} },
    },
    { timestamps: true }
);

adminActionLogSchema.index({ createdAt: -1 });
adminActionLogSchema.index({ admin: 1, createdAt: -1 });
adminActionLogSchema.index({ action: 1, createdAt: -1 });

const adminActionLogModel =
    mongoose.models.adminActionLog || mongoose.model('adminActionLog', adminActionLogSchema);

export default adminActionLogModel;