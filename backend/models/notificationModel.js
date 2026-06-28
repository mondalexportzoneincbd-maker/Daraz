import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true, index: true },
        title: { type: String, required: true, trim: true },
        message: { type: String, required: true, trim: true },
        type: {
            type: String,
            enum: ['order', 'promotion', 'security', 'system'],
            default: 'system',
            index: true,
        },
        isRead: { type: Boolean, default: false, index: true },
        link: { type: String, default: '' },
        metadata: { type: Object, default: {} },
        readAt: { type: Date, default: null },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null, index: true },
        createdByRole: { type: String, enum: ['admin', 'system'], default: 'system' },
    },
    { timestamps: true }
);

notificationSchema.index({ userId: 1, createdAt: -1 });

const notificationModel =
    mongoose.models.notification || mongoose.model('notification', notificationSchema);

export default notificationModel;