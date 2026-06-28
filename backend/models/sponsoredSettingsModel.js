import mongoose from 'mongoose';

const sponsoredSettingsSchema = new mongoose.Schema({
    key: { type: String, unique: true, default: 'default' },
    monthlyPrice: { type: Number, default: 250, min: 0 },
    yearlyPrice: { type: Number, default: 3000, min: 0 },
    supportedPaymentMethods: {
        type: [String],
        default: ['bkash', 'nagad', 'rocket']
    }
}, { timestamps: true });

const SponsoredSettings = mongoose.models.sponsored_settings || mongoose.model('sponsored_settings', sponsoredSettingsSchema);

export default SponsoredSettings;