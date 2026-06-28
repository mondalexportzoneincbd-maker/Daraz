import userModel from '../models/userModel.js';
import AffiliateCommission from '../models/AffiliateCommission.js';
import AffiliatePayout from '../models/AffiliatePayout.js';

const AFFILIATE_PAYOUT_MIN = Number(process.env.AFFILIATE_PAYOUT_MIN || 100);

const slugify = (input = '') => String(input).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 40);

const ensureAffiliateSlug = async (user) => {
    if (user.affiliateSlug) return user.affiliateSlug;
    const base = slugify(user.name || user.email?.split('@')[0] || 'partner') || 'partner';
    let candidate = `${base}-${String(user._id).slice(-6)}`;
    let i = 0;
    while (await userModel.exists({ affiliateSlug: candidate, _id: { $ne: user._id } })) {
        i += 1;
        candidate = `${base}-${String(user._id).slice(-4)}-${i}`;
    }
    user.affiliateSlug = candidate;
    await user.save();
    return candidate;
};

const getAffiliateOverview = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId).select('name referralCode affiliateSlug affiliateStats');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const affiliateSlug = await ensureAffiliateSlug(user);
        const recentCommissions = await AffiliateCommission.find({ referrerId: user._id })
            .sort({ createdAt: -1 })
            .limit(20)
            .populate('referredUserId', 'name email')
            .select('commissionAmount status createdAt orderAmount orderId referredUserId');

        const payouts = await AffiliatePayout.find({ userId: user._id }).sort({ createdAt: -1 }).limit(20);

        return res.json({
            success: true,
            referralCode: user.referralCode,
            affiliateSlug,
            referralLink: `${process.env.FRONTEND_URL || ''}/auth/sign-in?ref=${user.referralCode}`,
            affiliateLink: `${process.env.FRONTEND_URL || ''}/auth/sign-in?aff=${affiliateSlug}`,
            stats: user.affiliateStats || {
                clicks: 0,
                conversions: 0,
                totalCommission: 0,
                availableCommission: 0,
                paidCommission: 0,
            },
            minPayoutAmount: AFFILIATE_PAYOUT_MIN,
            recentCommissions,
            payouts,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to load affiliate overview' });
    }
};

const trackAffiliateClick = async (req, res) => {
    try {
        const slug = String(req.params.slug || '').trim().toLowerCase();
        const user = await userModel.findOne({ affiliateSlug: slug });
        if (!user) return res.status(404).json({ success: false, message: 'Affiliate not found' });

        user.affiliateStats = user.affiliateStats || {};
        user.affiliateStats.clicks = Number(user.affiliateStats.clicks || 0) + 1;
        await user.save();

        return res.json({ success: true, referralCode: user.referralCode, affiliateSlug: user.affiliateSlug });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to track click' });
    }
};

const requestAffiliatePayout = async (req, res) => {
    try {
        const amount = Number(req.body?.amount || 0);
        const method = String(req.body?.method || '').toLowerCase();
        const accountDetails = String(req.body?.accountDetails || '').trim();

        if (!['bank', 'bkash', 'nagad'].includes(method)) {
            return res.status(400).json({ success: false, message: 'Invalid payout method' });
        }
        if (!accountDetails) {
            return res.status(400).json({ success: false, message: 'Account details are required' });
        }

        const user = await userModel.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const available = Number(user.affiliateStats?.availableCommission || 0);
        if (amount < AFFILIATE_PAYOUT_MIN) {
            return res.status(400).json({ success: false, message: `Minimum payout amount is ৳${AFFILIATE_PAYOUT_MIN}` });
        }
        if (amount > available) {
            return res.status(400).json({ success: false, message: 'Insufficient available commission' });
        }

        const payout = await AffiliatePayout.create({
            userId: user._id,
            amount,
            method,
            accountDetails,
            status: 'requested',
        });

        user.affiliateStats.availableCommission = Number((available - amount).toFixed(2));
        await user.save();

        return res.json({ success: true, message: 'Payout requested', payout, stats: user.affiliateStats });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to request payout' });
    }
};

const listAffiliatePayoutsAdmin = async (req, res) => {
    try {
        const payouts = await AffiliatePayout.find({}).sort({ createdAt: -1 }).populate('userId', 'name email referralCode affiliateSlug');
        return res.json({ success: true, payouts });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to load payouts' });
    }
};

const updateAffiliatePayoutAdmin = async (req, res) => {
    try {
        const { payoutId } = req.params;
        const status = String(req.body?.status || '').toLowerCase();
        const note = String(req.body?.note || '').trim();

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const payout = await AffiliatePayout.findById(payoutId);
        if (!payout) return res.status(404).json({ success: false, message: 'Payout not found' });
        if (payout.status !== 'requested') {
            return res.status(400).json({ success: false, message: 'Payout already processed' });
        }

        const user = await userModel.findById(payout.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        payout.status = status;
        payout.note = note;
        payout.processedAt = new Date();
        payout.processedBy = req.userId || null;
        await payout.save();

        if (status === 'approved') {
            user.affiliateStats.paidCommission = Number((Number(user.affiliateStats?.paidCommission || 0) + Number(payout.amount || 0)).toFixed(2));

            await AffiliateCommission.updateMany(
                { referrerId: user._id, status: 'approved', payoutId: null },
                { $set: { status: 'paid', payoutId: payout._id, paidAt: new Date() } }
            );
        } else {
            user.affiliateStats.availableCommission = Number((Number(user.affiliateStats?.availableCommission || 0) + Number(payout.amount || 0)).toFixed(2));
        }

        await user.save();

        return res.json({ success: true, message: `Payout ${status}`, payout, stats: user.affiliateStats });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update payout' });
    }
};

export {
    getAffiliateOverview,
    trackAffiliateClick,
    requestAffiliatePayout,
    listAffiliatePayoutsAdmin,
    updateAffiliatePayoutAdmin,
    ensureAffiliateSlug,
};