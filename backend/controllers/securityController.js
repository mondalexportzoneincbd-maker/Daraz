 
import { securityOverview } from '../middleware/security.js';
import activityLogModel from '../models/activityLogModel.js';
import adminActionLogModel from '../models/adminActionLogModel.js';

export const getActivityLogs = async (req, res) => {
    try {
        const limit = Math.min(Number(req.query.limit || 100), 500);
        const role = String(req.query.role || '').trim();
        const method = String(req.query.method || '').trim().toUpperCase();
        const statusCode = Number(req.query.statusCode || 0);
        const path = String(req.query.path || '').trim();

        const filter = {};
        if (role) filter.role = role;
        if (method) filter.method = method;
        if (statusCode) filter.statusCode = statusCode;
        if (path) filter.path = { $regex: path, $options: 'i' };

        const logs = await activityLogModel
            .find(filter)
            .sort({ createdAt: -1 })
            .limit(limit)
            .populate('user', 'name email role');

        return res.json({ success: true, count: logs.length, logs });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch activity logs.' });
    }
};

export const getAdminActionLogs = async (req, res) => {
    try {
        const limit = Math.min(Number(req.query.limit || 100), 500);
        const action = String(req.query.action || '').trim();
        const method = String(req.query.method || '').trim().toUpperCase();
        const statusCode = Number(req.query.statusCode || 0);
        const path = String(req.query.path || '').trim();

        const filter = {};
        if (action) filter.action = { $regex: action, $options: 'i' };
        if (method) filter.method = method;
        if (statusCode) filter.statusCode = statusCode;
        if (path) filter.path = { $regex: path, $options: 'i' };

        const logs = await adminActionLogModel
            .find(filter)
            .sort({ createdAt: -1 })
            .limit(limit)
            .populate('admin', 'name email role');

        return res.json({ success: true, count: logs.length, logs });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch admin action logs.' });
    }
};


export const getSecurityOverview = async (req, res) => {
    try {
        return res.json({ success: true, security: securityOverview() });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch security overview.' });
    }

};