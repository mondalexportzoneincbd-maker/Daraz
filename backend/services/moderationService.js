import userModel from '../models/userModel.js';
import banHistoryModel from '../models/banHistoryModel.js';

const sanitizeReason = (reason = '') => String(reason || '').trim().slice(0, 500);

export const getBanStatusPayload = (user) => ({
    isBanned: Boolean(user?.isBanned),
    banType: user?.banType || null,
    banReason: user?.banReason || '',
    banSource: user?.banSource || '',
    banExpiresAt: user?.banExpiresAt || null,
    bannedAt: user?.bannedAt || null,
});

export const clearBanFields = (user) => {
    user.isBanned = false;
    user.banType = null;
    user.banReason = '';
    user.banSource = '';
    user.banExpiresAt = null;
    user.bannedAt = null;
    user.bannedBy = null;
    return user;
};

export const unbanIfExpired = async (user, options = {}) => {
    if (!user?.isBanned || user?.banType !== 'temporary' || !user?.banExpiresAt) return { unbanned: false };
    const now = new Date();
    if (new Date(user.banExpiresAt).getTime() > now.getTime()) return { unbanned: false };

    const previousReason = user.banReason;
    clearBanFields(user);
    await user.save();

    await banHistoryModel.create({
        userId: user._id,
        action: 'unban',
        source: options.source || 'system',
        reason: options.reason || 'Temporary ban expired automatically',
        metadata: { previousReason },
    });

    return { unbanned: true };
};

export const applyUserBan = async ({
    userId,
    reason,
    banType = 'temporary',
    durationHours = 24,
    source = 'admin',
    createdBy = null,
    metadata = {},
}) => {
    const user = await userModel.findById(userId);
    if (!user) return null;

    const normalizedBanType = banType === 'permanent' ? 'permanent' : 'temporary';
    const safeReason = sanitizeReason(reason) || 'Violation of platform policies';

    user.isBanned = true;
    user.banType = normalizedBanType;
    user.banReason = safeReason;
    user.banSource = source;
    user.bannedAt = new Date();
    user.bannedBy = createdBy || null;
    user.banExpiresAt = normalizedBanType === 'temporary'
        ? new Date(Date.now() + (Math.max(1, Number(durationHours || 24)) * 60 * 60 * 1000))
        : null;

    await user.save();

    await banHistoryModel.create({
        userId: user._id,
        action: 'ban',
        source,
        banType: normalizedBanType,
        reason: safeReason,
        expiresAt: user.banExpiresAt,
        createdBy: createdBy || null,
        metadata,
    });

    return user;
};

export const applyUserUnban = async ({ userId, reason = 'Ban removed by administrator', source = 'admin', createdBy = null }) => {
    const user = await userModel.findById(userId);
    if (!user) return null;
    if (!user.isBanned) return user;

    const previousBan = getBanStatusPayload(user);
    clearBanFields(user);
    await user.save();

    await banHistoryModel.create({
        userId: user._id,
        action: 'unban',
        source,
        reason: sanitizeReason(reason) || 'Ban removed',
        createdBy: createdBy || null,
        metadata: previousBan,
    });

    return user;
};

export const getUserBanHistory = async (userId) => {
    return banHistoryModel.find({ userId }).sort({ createdAt: -1 }).limit(100).populate('createdBy', 'name email role');
};