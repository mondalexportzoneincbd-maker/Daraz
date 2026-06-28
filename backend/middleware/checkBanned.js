import User from '../models/userModel.js';
import { unbanIfExpired } from '../services/moderationService.js';

const checkBanned = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return next();

        await unbanIfExpired(user, { source: 'system', reason: 'Temporary ban expired during request check' });

        if (user.isBanned) {
            return res.status(403).json({
                success: false,
                isBanned: true,
                message: 'Your account is suspended.',
                reason: user.banReason || 'Account suspended by administrator',
                banType: user.banType || 'permanent',
                banExpiresAt: user.banExpiresAt || null,
            });
        }

        next();
    } catch (err) {
        console.error('Error in checkBanned middleware:', err);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export default checkBanned;