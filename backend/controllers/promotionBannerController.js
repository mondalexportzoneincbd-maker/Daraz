import PromotionBanner from '../models/promotionBannerModel.js';
import { uploadOptimizedImage } from '../utils/cloudinaryImage.js';

const isCurrentlyActive = (item) => {
    const now = new Date();
    const started = !item.startDate || new Date(item.startDate) <= now;
    const notEnded = !item.endDate || new Date(item.endDate) >= now;
    return item.isActive && started && notEnded;
};

const normalizePayload = (body = {}) => ({
    type: body.type === 'promotion' ? 'promotion' : 'banner',
    title: String(body.title || '').trim(),
    subtitle: String(body.subtitle || '').trim(),
    description: String(body.description || '').trim(),
    imageUrl: String(body.imageUrl || '').trim(),
    mobileImageUrl: String(body.mobileImageUrl || '').trim(),
    link: String(body.link || '/').trim(),
    buttonText: String(body.buttonText || 'Shop Now').trim(),
    bgColor: String(body.bgColor || 'from-orange-500 to-rose-500').trim(),
    textColor: String(body.textColor || 'text-white').trim(),
    promoCode: String(body.promoCode || '').trim(),
    discountText: String(body.discountText || '').trim(),
    sortOrder: Number(body.sortOrder) || 0,
    isActive: body.isActive === undefined ? true : String(body.isActive) === 'true' || body.isActive === true,
    startDate: body.startDate ? new Date(body.startDate) : null,
    endDate: body.endDate ? new Date(body.endDate) : null
});

const uploadIfProvided = async (file) => {
    if (!file?.path) return '';
    const result = await uploadOptimizedImage(file.path, 'promotion-banners');
    return result.secureUrl;
};

export const createPromotionBanner = async (req, res) => {
    try {
        const payload = normalizePayload(req.body);

        const imageUploadUrl = await uploadIfProvided(req.files?.image?.[0]);
        const mobileUploadUrl = await uploadIfProvided(req.files?.mobileImage?.[0]);

        payload.imageUrl = imageUploadUrl || payload.imageUrl;
        payload.mobileImageUrl = mobileUploadUrl || payload.mobileImageUrl;

        if (!payload.title || !payload.imageUrl) {
            return res.status(400).json({ success: false, message: 'Title and image are required' });
        }

        if (payload.startDate && payload.endDate && payload.startDate > payload.endDate) {
            return res.status(400).json({ success: false, message: 'Start date must be before end date' });
        }

        const created = await PromotionBanner.create({
            ...payload,
            createdBy: req.user?._id || null
        });

        return res.status(201).json({ success: true, item: created });
    } catch (error) {
        console.error('Create promotion/banner failed:', error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const listAdminPromotionBanners = async (_req, res) => {
    try {
        const items = await PromotionBanner.find({}).sort({ type: 1, sortOrder: 1, createdAt: -1 });
        return res.json({ success: true, items });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
export const updatePromotionBanner = async (req, res) => {
    try {
        const item = await PromotionBanner.findById(req.params.id);
        if (!item) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }

        const payload = normalizePayload({ ...item.toObject(), ...req.body });
        const imageUploadUrl = await uploadIfProvided(req.files?.image?.[0]);
        const mobileUploadUrl = await uploadIfProvided(req.files?.mobileImage?.[0]);

        payload.imageUrl = imageUploadUrl || payload.imageUrl;
        payload.mobileImageUrl = mobileUploadUrl || payload.mobileImageUrl;

        if (!payload.title || !payload.imageUrl) {
            return res.status(400).json({ success: false, message: 'Title and image are required' });
        }

        if (payload.startDate && payload.endDate && payload.startDate > payload.endDate) {
            return res.status(400).json({ success: false, message: 'Start date must be before end date' });
        }

        Object.assign(item, payload);
        await item.save();

        return res.json({ success: true, item });
    } catch (error) {
        console.error('Update promotion/banner failed:', error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const deletePromotionBanner = async (req, res) => {
    try {
        const deleted = await PromotionBanner.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }
        return res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const publicPromotionBanners = async (_req, res) => {
    try {
        const items = await PromotionBanner.find({ isActive: true }).sort({ type: 1, sortOrder: 1, createdAt: -1 });
        const activeItems = items.filter(isCurrentlyActive);

        const banners = activeItems.filter((item) => item.type === 'banner');
        const promotions = activeItems.filter((item) => item.type === 'promotion');

        return res.json({ success: true, banners, promotions });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};