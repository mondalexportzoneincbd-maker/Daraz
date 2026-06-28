export const decodeAdminToken = (token) => {
    try {
        const payload = token?.split('.')?.[1];
        if (!payload) return null;
        return JSON.parse(atob(payload));
    } catch {
        return null;
    }
};

export const getAdminLevelFromToken = (token) => {
    const payload = decodeAdminToken(token);
    return payload?.adminLevel || 'super_admin';
};