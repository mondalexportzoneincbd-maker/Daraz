import fs from 'fs/promises';
import mongoose from 'mongoose';
import notificationModel from '../models/notificationModel.js';
import userModel from '../models/userModel.js';
import { uploadOptimizedImage } from '../utils/cloudinaryImage.js';
import { createBulkInAppNotifications } from '../utils/notificationService.js';

export const getMyNotifications = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
        const skip = (page - 1) * limit;

        const [items, total, unreadCount] = await Promise.all([
            notificationModel
                .find({ userId: req.userId })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            notificationModel.countDocuments({ userId: req.userId }),
            notificationModel.countDocuments({ userId: req.userId, isRead: false }),
        ]);

        return res.json({
            success: true,
            notifications: items,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
            unreadCount,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getMyNotificationById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: 'Invalid notification id' });
        }
        const notification = await notificationModel.findOne({ _id: id, userId: req.userId });

        if (!notification) {
            return res.status(404).json({ success: false, message: 'Notification not found' });
        }

        return res.json({ success: true, notification });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const markNotificationRead = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: 'Invalid notification id' });
        }
        const notification = await notificationModel.findOneAndUpdate(
            { _id: id, userId: req.userId },
            { isRead: true, readAt: new Date() },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ success: false, message: 'Notification not found' });
        }

        return res.json({ success: true, notification });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const markAllNotificationsRead = async (req, res) => {
    try {
        await notificationModel.updateMany(
            { userId: req.userId, isRead: false },
            { isRead: true, readAt: new Date() }
        );

        return res.json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getNotificationPreferences = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId).select('notificationPreferences');

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        return res.json({
            success: true,
            notificationPreferences: user.notificationPreferences || {
                inApp: true,
                orderUpdates: true,
                promotions: true,
                security: true,
                system: true,
            },
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const updateNotificationPreferences = async (req, res) => {
    try {
        const allowedKeys = ['inApp', 'orderUpdates', 'promotions', 'security', 'system'];
        const updates = {};

        allowedKeys.forEach((key) => {
            if (typeof req.body?.[key] === 'boolean') {
                updates[`notificationPreferences.${key}`] = req.body[key];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ success: false, message: 'No valid preference provided' });
        }

        const user = await userModel.findByIdAndUpdate(req.userId, { $set: updates }, { new: true })
            .select('notificationPreferences');

        return res.json({
            success: true,
            message: 'Notification preferences updated',
            notificationPreferences: user.notificationPreferences,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const sendAdminNotification = async (req, res) => {
    try {
        const {
            title,
            message,
            type = 'system',
            target = 'all',
            userIds = [],
            link = '',
            metadata = {},
        } = req.body || {};

        const parsedUserIds = (() => {
            if (Array.isArray(userIds)) return userIds;
            if (typeof userIds === 'string' && userIds.trim()) {
                try {
                    const parsed = JSON.parse(userIds);
                    return Array.isArray(parsed) ? parsed : [];
                } catch {
                    return [];
                }
            }
            return [];
        })();

        const parsedMetadata = (() => {
            if (metadata && typeof metadata === 'object' && !Array.isArray(metadata)) {
                return metadata;
            }
            if (typeof metadata === 'string' && metadata.trim()) {
                try {
                    const parsed = JSON.parse(metadata);
                    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
                } catch {
                    return {};
                }
            }
            return {};
        })();

        const normalizedTitle = String(title || '').trim();
        const normalizedMessage = String(message || '').trim();

        if (!normalizedTitle || !normalizedMessage) {
            return res.status(400).json({ success: false, message: 'Title and message are required' });
        }

        const allowedTypes = ['order', 'promotion', 'security', 'system'];
        if (!allowedTypes.includes(type)) {
            return res.status(400).json({ success: false, message: 'Invalid notification type' });
        }

        let recipientIds = [];

        if (target === 'all') {
            const users = await userModel.find({ role: { $ne: 'admin' } }).select('_id');
            recipientIds = users.map((user) => user._id);
        } else if (target === 'users') {
            if (!Array.isArray(parsedUserIds) || parsedUserIds.length === 0) {
                return res.status(400).json({ success: false, message: 'userIds are required for users target' });
            }
            const users = await userModel.find({
                _id: { $in: parsedUserIds },
                role: { $ne: 'admin' },
            }).select('_id');
            recipientIds = users.map((user) => user._id);
        } else {
            return res.status(400).json({ success: false, message: 'Invalid target. Use "all" or "users".' });
        }

        if (recipientIds.length === 0) {
            return res.status(404).json({ success: false, message: 'No eligible users found for notification' });
        }

        let imageUrl = '';
        if (req.file?.path) {
            const uploadResult = await uploadOptimizedImage(req.file.path, 'notifications');
            imageUrl = uploadResult.secureUrl || uploadResult.webpUrl || '';
            await fs.unlink(req.file.path).catch(() => { });
        }

        const finalMetadata = {
            ...parsedMetadata,
            ...(imageUrl ? { imageUrl } : {}),
        };

        const result = await createBulkInAppNotifications({
            userIds: recipientIds,
            title: normalizedTitle,
            message: normalizedMessage,
            type,
            link: String(link || '').trim(),
            metadata: finalMetadata,
            createdBy: req.userId || null,
            createdByRole: 'admin',
        });

        return res.json({
            success: true,
            message: 'Notification sent successfully',
            target,
            requestedRecipients: recipientIds.length,
            delivered: result.createdCount,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getAdminNotificationHistory = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
        const skip = (page - 1) * limit;

        const [items, total] = await Promise.all([
            notificationModel
                .find({ createdByRole: 'admin' })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate('userId', 'name email')
                .populate('createdBy', 'name email'),
            notificationModel.countDocuments({ createdByRole: 'admin' }),
        ]);

        return res.json({
            success: true,
            notifications: items,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};