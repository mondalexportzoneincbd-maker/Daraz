import notificationModel from '../models/notificationModel.js';
import userModel from '../models/userModel.js';
import { emitToUser } from './socketManager.js';

const preferenceKeyByType = {
    order: 'orderUpdates',
    promotion: 'promotions',
    security: 'security',
    system: 'system',
};

export const createInAppNotification = async ({ userId, title, message, type = 'system', link = '', metadata = {} }) => {
    if (!userId || !title || !message) return null;

    const user = await userModel.findById(userId).select('notificationPreferences');
    if (!user) return null;

    const prefs = user.notificationPreferences || {};
    const inAppEnabled = prefs.inApp !== false;
    const categoryKey = preferenceKeyByType[type] || 'system';
    const categoryEnabled = prefs[categoryKey] !== false;

    if (!inAppEnabled || !categoryEnabled) {
        return null;
    }

    const notification = await notificationModel.create({
        userId,
        title,
        message,
        type,
        link,
        metadata,
    });

    emitToUser(String(userId), 'notification:new', notification);

    return notification;
};

export const createBulkInAppNotifications = async ({
    userIds = [],
    title,
    message,
    type = 'system',
    link = '',
    metadata = {},
    createdBy = null,
    createdByRole = 'admin',
}) => {
    if (!Array.isArray(userIds) || userIds.length === 0 || !title || !message) {
        return { createdCount: 0, notifications: [] };
    }


    const users = await userModel
        .find({ _id: { $in: userIds } })
        .select('_id notificationPreferences');

    const eligibleUserIds = users
        .filter((user) => {
            const prefs = user.notificationPreferences || {};
            const inAppEnabled = prefs.inApp !== false;
            const categoryKey = preferenceKeyByType[type] || 'system';
            const categoryEnabled = prefs[categoryKey] !== false;
            return inAppEnabled && categoryEnabled;
        })
        .map((user) => user._id);

    if (eligibleUserIds.length === 0) {
        return { createdCount: 0, notifications: [] };
    }

    const now = new Date();
    const docs = eligibleUserIds.map((userId) => ({
        userId,
        title,
        message,
        type,
        link,
        metadata,
        createdBy,
        createdByRole,
        createdAt: now,
        updatedAt: now,
    }));

    const notifications = await notificationModel.insertMany(docs, { ordered: false });

    notifications.forEach((notification) => {
        emitToUser(String(notification.userId), 'notification:new', notification);
    });

    return { createdCount: notifications.length, notifications };
};