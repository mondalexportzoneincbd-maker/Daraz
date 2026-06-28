export const getUserBadgeFlags = (user = {}) => {
    const role = String(user.role || '').toLowerCase();

    return {
        verifiedBuyer: Boolean(user.verifiedBuyerBadge || user.hasVerifiedBadge),
        seller: role === 'seller',
        admin: role === 'admin',
    };
};

export const getUserBadges = (user = {}) => {
    const flags = getUserBadgeFlags(user);

    const badges = [];
    if (flags.verifiedBuyer) {
        badges.push({ key: 'verifiedBuyer', label: 'Verified Buyer' });
    }
    if (flags.seller) {
        badges.push({ key: 'seller', label: 'Seller' });
    }
    if (flags.admin) {
        badges.push({ key: 'admin', label: 'Admin' });
    }

    return {
        flags,
        badges,
    };
};