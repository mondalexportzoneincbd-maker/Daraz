export const requireSuperAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Admin access required.' });
    }

    if (req.user.adminLevel !== 'super_admin') {
        return res.status(403).json({ success: false, message: 'Only super admin can perform this action.' });
    }

    return next();
};