import mongoose from 'mongoose';

const promotionBannerSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ['banner', 'promotion'],
            required: true,
            default: 'banner'
        },
        title: { type: String, required: true, trim: true },
        subtitle: { type: String, trim: true, default: '' },
        description: { type: String, trim: true, default: '' },
        imageUrl: { type: String, required: true, trim: true },
        mobileImageUrl: { type: String, trim: true, default: '' },
        link: { type: String, trim: true, default: '/' },
        buttonText: { type: String, trim: true, default: 'Shop Now' },
        bgColor: { type: String, trim: true, default: 'from-orange-500 to-rose-500' },
        textColor: { type: String, trim: true, default: 'text-white' },
        promoCode: { type: String, trim: true, default: '' },
        discountText: { type: String, trim: true, default: '' },
        sortOrder: { type: Number, default: 0 },
        isActive: { type: Boolean, default: true },
        startDate: { type: Date, default: null },
        endDate: { type: Date, default: null },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null }
    },
    { timestamps: true }
);

promotionBannerSchema.index({ type: 1, isActive: 1, sortOrder: 1, createdAt: -1 });

const PromotionBanner =
    mongoose.models.promotionbanner || mongoose.model('promotionbanner', promotionBannerSchema);

export default PromotionBanner;