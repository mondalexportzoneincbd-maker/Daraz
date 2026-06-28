import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        role: { type: String, default: 'guest' },
        method: { type: String, required: true },
        path: { type: String, required: true },
        statusCode: { type: Number, required: true },
        ip: { type: String, default: '' },
        userAgent: { type: String, default: '' },
        requestId: { type: String, default: '' },
        meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    },
    { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ user: 1, createdAt: -1 });
activityLogSchema.index({ path: 1, method: 1 });

const activityLogModel =
    mongoose.models.activityLog || mongoose.model('activityLog', activityLogSchema);

export default activityLogModel;
