
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import activityLogModel from '../models/activityLogModel.js';
import adminActionLogModel from '../models/adminActionLogModel.js';
import userModel from '../models/userModel.js';

const isProduction = process.env.NODE_ENV === 'production';
const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const AUTH_RATE_LIMIT_WINDOW_MS = Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000);
const AUTH_RATE_LIMIT_MAX = Number(process.env.AUTH_RATE_LIMIT_MAX || 10);
const API_RATE_LIMIT_WINDOW_MS = Number(process.env.API_RATE_LIMIT_WINDOW_MS || 60 * 1000);
const API_RATE_LIMIT_MAX = Number(process.env.API_RATE_LIMIT_MAX || 120);

const authRateStore = new Map();
const apiRateStore = new Map();

const countActiveRateLimitEntries = (store) => {
    const now = Date.now();
    let active = 0;
    for (const value of store.values()) {
        if (value.expiresAt >= now) active += 1;
    }
    return active;
};

const csrfExemptPaths = [
    '/api/user/login',
    '/api/user/register',
    '/api/user/admin',
    '/api/user/send-reset-otp',
    '/api/user/reset-password',
    '/api/user/auth/refresh',
    '/api/user/2fa/verify',
    '/api/payment/webhook',
];

const sensitiveKeys = new Set(['password', 'token', 'otp', 'verifyotp', 'resetotp']);

const getClientIp = (req) =>
    req.headers['x-forwarded-for']?.toString().split(',')[0].trim() || req.ip || req.socket?.remoteAddress || 'unknown';

const shouldSkipCsrf = (req) =>
    !STATE_CHANGING_METHODS.has(req.method) || csrfExemptPaths.some((path) => req.path.startsWith(path));

const sanitizeString = (value) =>
    value
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=\s*['"][^'"]*['"]/gi, '')
        .trim();

const sanitizeValue = (value, key = '') => {
    if (typeof value === 'string') {
        if (sensitiveKeys.has(String(key).toLowerCase())) return value;
        return sanitizeString(value);
    }

    if (Array.isArray(value)) {
        return value.map((item) => sanitizeValue(item, key));
    }

    if (value && typeof value === 'object') {
        const sanitized = {};
        for (const [nestedKey, nestedValue] of Object.entries(value)) {
            sanitized[nestedKey] = sanitizeValue(nestedValue, nestedKey);
        }
        return sanitized;
    }

    return value;
};

const runRateLimit = (store, windowMs, maxRequests) => (req, res, next) => {
    const key = `${getClientIp(req)}:${req.path}`;
    const now = Date.now();
    const existing = store.get(key);

    if (!existing || existing.expiresAt < now) {
        store.set(key, { count: 1, expiresAt: now + windowMs });
        return next();
    }

    if (existing.count >= maxRequests) {
        const retryAfterSec = Math.ceil((existing.expiresAt - now) / 1000);
        res.set('Retry-After', String(retryAfterSec));
        return res.status(429).json({ success: false, message: 'Too many requests. Please try again later.' });
    }

    existing.count += 1;
    store.set(key, existing);
    return next();
};

setInterval(() => {
    const now = Date.now();
    for (const [key, value] of apiRateStore.entries()) {
        if (value.expiresAt < now) apiRateStore.delete(key);
    }
    for (const [key, value] of authRateStore.entries()) {
        if (value.expiresAt < now) authRateStore.delete(key);
    }
}, 60 * 1000).unref();

const apiRateLimitMiddleware = runRateLimit(apiRateStore, API_RATE_LIMIT_WINDOW_MS, API_RATE_LIMIT_MAX);

// User sign-in must remain available even after repeated attempts, so bypass
// the application-wide API limiter for this endpoint.
export const apiRateLimiter = (req, res, next) =>
    req.path === '/api/user/login' ? next() : apiRateLimitMiddleware(req, res, next);
export const authRateLimiter = runRateLimit(authRateStore, AUTH_RATE_LIMIT_WINDOW_MS, AUTH_RATE_LIMIT_MAX);

export const xssProtection = (req, res, next) => {
    const sanitizedBody = sanitizeValue(req.body);
    const sanitizedQuery = sanitizeValue(req.query);
    const sanitizedParams = sanitizeValue(req.params);

    if (req.body && typeof req.body === 'object' && sanitizedBody && typeof sanitizedBody === 'object') {
        Object.assign(req.body, sanitizedBody);
    } else {
        req.body = sanitizedBody;
    }

    if (req.query && typeof req.query === 'object' && sanitizedQuery && typeof sanitizedQuery === 'object') {
        Object.assign(req.query, sanitizedQuery);
    }

    if (req.params && typeof req.params === 'object' && sanitizedParams && typeof sanitizedParams === 'object') {
        Object.assign(req.params, sanitizedParams);
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; base-uri 'self'");
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

    next();
};

export const issueCsrfToken = (req, res, next) => {
    if (!req.cookies?.csrfToken) {
        const token = crypto.randomBytes(32).toString('hex');
        res.cookie('csrfToken', token, {
            httpOnly: false,
            secure: isProduction,
            sameSite: isProduction ? 'None' : 'Lax',
            maxAge: 24 * 60 * 60 * 1000,
            path: '/',
        });
        req.csrfToken = token;
    }

    if (!req.csrfToken) {
        req.csrfToken = req.cookies?.csrfToken;
    }

    next();
};

export const csrfProtection = (req, res, next) => {
    if (shouldSkipCsrf(req)) return next();

    if (!req.cookies?.token) return next();

    const cookieToken = req.cookies?.csrfToken;
    const headerToken = req.headers['x-csrf-token'];

    if (!cookieToken || !headerToken || cookieToken !== headerToken) {
        return res.status(403).json({ success: false, message: 'CSRF token validation failed.' });
    }

    return next();
};

export const csrfTokenHandler = (req, res) => {
    return res.json({ success: true, csrfToken: req.csrfToken || req.cookies?.csrfToken || '' });
};

export const attachRequestIdentity = async (req, res, next) => {
    try {
        const token = req.cookies?.token;
        if (!token) return next();

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded?.id) {
            const user = await userModel.findById(decoded.id).select('_id role email');
            if (user) req.requestUser = user;
        } else if (decoded?.role) {
            req.requestUser = { _id: null, role: decoded.role, email: decoded.email || '' };
        }
    } catch (error) {
        // noop
    }

    return next();
};

export const activityLogger = (req, res, next) => {
    const startedAt = Date.now();

    res.on('finish', async () => {
        try {
            await activityLogModel.create({
                user: req.requestUser?._id || null,
                role: req.requestUser?.role || 'guest',
                method: req.method,
                path: req.originalUrl,
                statusCode: res.statusCode,
                ip: getClientIp(req),
                userAgent: req.get('user-agent') || '',
                requestId: req.headers['x-request-id'] || '',
                meta: { durationMs: Date.now() - startedAt },
            });
        } catch (error) {
            // noop
        }
    });

    next();
};

export const adminActionLogger = (actionName = 'admin_action') => (req, res, next) => {
    res.on('finish', async () => {
        if (res.statusCode >= 400) return;
        try {
            if (!(req.requestUser?.role === 'admin' || req.user?.role === 'admin')) return;
            await adminActionLogModel.create({
                admin: req.requestUser?._id || req.user?._id || null,
                adminEmail: req.requestUser?.email || req.user?.email || '',
                action: actionName,
                method: req.method,
                path: req.originalUrl,
                statusCode: res.statusCode,
                ip: getClientIp(req),
                userAgent: req.get('user-agent') || '',
                targetUserId: req.params?.userId || '',
                details: { bodyKeys: Object.keys(req.body || {}) },
            });
        } catch (error) {
            // noop
        }
    });

    next();
};

export const roleBasedAccess = (...allowedRoles) => (req, res, next) => {
    const role = req.user?.role || req.requestUser?.role;
    if (!role || !allowedRoles.includes(role)) {
        return res.status(403).json({ success: false, message: 'Forbidden: insufficient role permissions.' });
    }
    return next();
};
export const securityOverview = () => ({
    csrf: {
        enabled: true,
        exemptPaths: csrfExemptPaths,
    },
    rateLimiting: {
        api: { windowMs: API_RATE_LIMIT_WINDOW_MS, max: API_RATE_LIMIT_MAX, activeKeys: countActiveRateLimitEntries(apiRateStore) },
        auth: { windowMs: AUTH_RATE_LIMIT_WINDOW_MS, max: AUTH_RATE_LIMIT_MAX, activeKeys: countActiveRateLimitEntries(authRateStore) },
    },
    headers: ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'X-XSS-Protection', 'Content-Security-Policy', 'Permissions-Policy'],
});

