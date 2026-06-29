export const getCustomerBadgeVariant = (user = {}) => {
    const role = String(user.role || '').toLowerCase();
    if (role === 'seller') return null;
    if (user.customerMembershipBadge) return String(user.customerMembershipBadge).toLowerCase();
    if (Number(user.deliveredOrdersCount || 0) >= 10 || user.customerBadge === 'regular') return 'regular';
    return 'standard';
};

export const getUserBadgeFlags = (user = {}) => {
    const role = String(user.role || '').toLowerCase();
    const customerBadge = getCustomerBadgeVariant(user);

    return {
        verifiedBuyer: Boolean(user.verifiedBuyerBadge || user.hasVerifiedBadge),
        seller: role === 'seller',
        admin: role === 'admin',
        customer: Boolean(customerBadge),
        customerBadge,
        membership: Boolean(user.customerMembershipBadge),
    };
};

export const getUserBadges = (user = {}) => {
    const flags = getUserBadgeFlags(user);

    const badges = [];

    if (flags.seller) {
        badges.push({ key: 'seller', label: 'Seller', variant: 'default', type: 'seller' });
    } else if (flags.customerBadge) {
        const labels = {
            standard: 'Standard Customer',
            regular: 'Regular Customer',
            gold: 'Gold Member',
            platinum: 'Platinum Member',
            diamond: 'Diamond Member',
            vip: 'VIP Customer',
        };
        badges.push({ key: 'customer', label: labels[flags.customerBadge] || 'Customer', variant: flags.customerBadge, type: 'customer' });
    }

    if (flags.verifiedBuyer) badges.push({ key: 'verifiedBuyer', label: 'Verified Buyer' });
    if (flags.admin) badges.push({ key: 'admin', label: 'Admin' });

    return { flags, badges };
};