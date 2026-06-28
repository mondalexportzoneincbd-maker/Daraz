import sellerModel from '../models/Seller.js';

export const requireAdminRole = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    return next();
};

export const requireSellerRole = async (req, res, next) => {
    const seller = await sellerModel.findOne({ userId: req.userId });
    if (!seller || seller.status !== 'approved') {
        return res.status(403).json({ success: false, message: 'Approved seller access required' });
    }

    req.seller = seller;
    return next();
};