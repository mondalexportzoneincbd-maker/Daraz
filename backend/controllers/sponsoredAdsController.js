import SponsoredCampaign from '../models/sponsoredCampaignModel.js';
import SponsoredSettings from '../models/sponsoredSettingsModel.js';
import productModel from '../models/productModel.js';
import Seller from '../models/Seller.js';

export const getSponsoredSettings = async () => SponsoredSettings.findOneAndUpdate(
    { key: 'default' },
    {
        $setOnInsert: {
            key: 'default',
            monthlyPrice: 250,
            yearlyPrice: 3000,
            supportedPaymentMethods: ['bkash', 'nagad', 'rocket']
        }
    },
    { upsert: true, new: true }
);

const closeExpiredCampaigns = async () => {
    const now = new Date();
    await SponsoredCampaign.updateMany(
        { status: 'active', endDate: { $lt: now } },
        { $set: { status: 'closed', closedAt: now } }
    );
};

export const createCampaign = async (req, res) => {
    const { productId, planType, paymentMethod, paymentNumber, paymentTransactionId } = req.body;
    const settings = await getSponsoredSettings();
    const sellerCode = String(req.seller?.sellerId || '').trim();

    if (!productId) return res.status(400).json({ success: false, message: 'productId is required' });
    if (!['monthly', 'yearly'].includes(planType)) {
        return res.status(400).json({ success: false, message: 'planType must be monthly or yearly' });
    }
    if (!settings.supportedPaymentMethods.includes(paymentMethod)) {
        return res.status(400).json({ success: false, message: 'Invalid payment method' });
    }
    if (!paymentNumber?.trim()) {
        return res.status(400).json({ success: false, message: 'Payment number is required' });
    }
    if (!paymentTransactionId?.trim()) {
        return res.status(400).json({ success: false, message: 'Transaction ID is required' });
    }
    if (!sellerCode) {
        return res.status(400).json({ success: false, message: 'Seller ID is required to submit sponsored ad payments securely' });
    }

    const ownedProduct = await productModel.findOne({ _id: productId, sellerId: req.seller._id });
    if (!ownedProduct) return res.status(404).json({ success: false, message: 'Product not found for seller' });

    const existing = await SponsoredCampaign.findOne({
        productId,
        sellerId: req.userId,
        status: { $in: ['pending', 'active'] }
    });
    if (existing) {
        return res.status(400).json({ success: false, message: 'This product already has a pending/active sponsored ad request' });
    }

    const durationMonths = planType === 'yearly' ? 12 : 1;
    const amountPaid = planType === 'yearly' ? settings.yearlyPrice : settings.monthlyPrice;

    const campaign = await SponsoredCampaign.create({
        sellerId: req.userId,
        sellerCode,
        productId,
        planType,
        durationMonths,
        amountPaid,
        paymentMethod,
        paymentNumber: paymentNumber.trim(),
        paymentTransactionId: paymentTransactionId.trim(),
        status: 'pending',
    });

    return res.status(201).json({ success: true, message: 'Sponsorship request sent to admin for approval', campaign });
};

export const getMyCampaigns = async (req, res) => {
    await closeExpiredCampaigns();
    const campaigns = await SponsoredCampaign.find({ sellerId: req.userId })
        .populate('productId', 'name images price')
        .sort({ createdAt: -1 });

    res.json({ success: true, campaigns });
};

export const updateCampaign = async (_req, res) => {
    res.status(400).json({ success: false, message: 'Campaign editing is disabled. Create a new request if needed.' });
};

export const toggleCampaign = async (_req, res) => {
    res.status(400).json({ success: false, message: 'Manual activate/pause is not allowed for fixed-duration sponsorships.' });
};

export const getAllCampaigns = async (_req, res) => {
    await closeExpiredCampaigns();
    const campaigns = await SponsoredCampaign.find({})
        .populate('productId', 'name images')
        .populate('sellerId', 'name email phone')
        .sort({ createdAt: -1 })
        .lean();

    const sellerUserIds = [...new Set(campaigns
        .map((campaign) => campaign?.sellerId?._id)
        .filter(Boolean)
        .map((id) => String(id)))];

    const sellerProfiles = await Seller.find({ userId: { $in: sellerUserIds } })
        .select('userId sellerId businessName')
        .lean();

    const sellerProfileByUserId = new Map(
        sellerProfiles.map((profile) => [String(profile.userId), profile])
    );

    const campaignsWithSellerCode = campaigns.map((campaign) => {
        const userId = campaign?.sellerId?._id ? String(campaign.sellerId._id) : '';
        const sellerProfile = sellerProfileByUserId.get(userId);

        return {
            ...campaign,
            sellerCode: campaign.sellerCode || sellerProfile?.sellerId || '',
            sellerProfile: sellerProfile
                ? {
                    sellerId: sellerProfile.sellerId || '',
                    businessName: sellerProfile.businessName || ''
                }
                : null
        };
    });

    res.json({ success: true, campaigns: campaignsWithSellerCode });
};

export const approveCampaign = async (req, res) => {
    const campaign = await SponsoredCampaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (campaign.status !== 'pending') {
        return res.status(400).json({ success: false, message: 'Only pending campaigns can be approved' });
    }

    const now = new Date();
    const endDate = new Date(now);
    endDate.setMonth(endDate.getMonth() + Number(campaign.durationMonths || 1));

    campaign.status = 'active';
    campaign.approvedAt = now;
    campaign.startDate = now;
    campaign.endDate = endDate;
    campaign.adminNote = req.body?.adminNote?.trim?.() || campaign.adminNote;
    await campaign.save();

    res.json({ success: true, campaign });
};

export const rejectCampaign = async (req, res) => {
    const campaign = await SponsoredCampaign.findByIdAndUpdate(
        req.params.id,
        { status: 'rejected', rejectedAt: new Date(), adminNote: req.body?.adminNote?.trim?.() || '' },
        { new: true }
    );
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, campaign });
};

export const updateSettings = async (req, res) => {
    const settings = await getSponsoredSettings();
    ['monthlyPrice', 'yearlyPrice'].forEach((key) => {
        if (req.body[key] !== undefined) settings[key] = Number(req.body[key]);
    });
    if (Array.isArray(req.body.supportedPaymentMethods) && req.body.supportedPaymentMethods.length) {
        settings.supportedPaymentMethods = req.body.supportedPaymentMethods;
    }
    await settings.save();
    res.json({ success: true, settings });
};

export const getSettings = async (_req, res) => {
    const settings = await getSponsoredSettings();
    res.json({ success: true, settings });
};

export const getPublicSettings = async (_req, res) => {
    const settings = await getSponsoredSettings();
    res.json({
        success: true,
        settings: {
            monthlyPrice: settings.monthlyPrice,
            yearlyPrice: settings.yearlyPrice,
            supportedPaymentMethods: settings.supportedPaymentMethods
        }
    });
};

export const getFeaturedCampaigns = async (_req, res) => {
    await closeExpiredCampaigns();
    const now = new Date();
    const campaigns = await SponsoredCampaign.find({
        status: 'active',
        startDate: { $lte: now },
        endDate: { $gte: now }
    })
        .populate('productId', 'name images price')
        .sort({ createdAt: -1 })
        .limit(20);
    res.json({ success: true, campaigns });
};

export const billSponsoredClick = async (_req, res) => {
    res.json({ success: true, charged: false, reason: 'Fixed-duration sponsored ads do not charge per click' });
};

export const closeExpiredSponsoredAds = closeExpiredCampaigns;