import userModel from "../models/userModel.js";
import Seller from "../models/Seller.js";
import SellerDeletionLog from "../models/SellerDeletionLog.js";
import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { EMAIL_VERIFY_TEMPLATE, PASSWORD_RESET_TEMPLATE } from '../config/emailTemplates.js';
import productModel from "../models/productModel.js";
import couponModel from "../models/couponModel.js";
import emailWrapper from "../config/emailLayout.js";
import { UAParser } from "ua-parser-js";
import updateMembershipTier from "../utils/membership.js";
import loginHistoryModel from "../models/loginHistoryModel.js";
import { sendTwilioSms, canSendSms } from '../utils/twilioService.js';
import eventEmitter from '../utils/eventEmitter.js';
import reviewModel from "../models/reviewModel.js";
import generate7DigitId from "../utils/generateCustomerId.js";
import { sendEmail } from "../config/emailService.js";
import { getUserBadges } from "../utils/badgeUtils.js";
import {
    BADGE_DELIVERED_ORDER_THRESHOLD,
    syncBadgeRequestFromDeliveredOrders,
} from "../utils/badgeVerification.js";
import badgeRequestModel from "../models/badgeRequestModel.js";
import banHistoryModel from "../models/banHistoryModel.js";
import { applyUserBan, applyUserUnban, getUserBanHistory, unbanIfExpired } from "../services/moderationService.js";

const createToken = (id, tokenVersion, expiresIn = "7d", purpose = "auth") => {
    return jwt.sign({ id, tokenVersion, purpose }, process.env.JWT_SECRET, { expiresIn });
};
const MAX_USER_SESSIONS = Number(process.env.MAX_USER_SESSIONS || 5);
const addSessionToken = (user, token) => {
    const existing = Array.isArray(user.sessions) ? user.sessions : [];
    const withoutCurrent = existing.filter((session) => session?.token !== token);
    const nextSessions = [{ token, createdAt: new Date(), lastUsedAt: new Date() }, ...withoutCurrent];
    user.sessions = nextSessions.slice(0, MAX_USER_SESSIONS);
};

const isStrongPassword = (password) =>
    validator.isStrongPassword(password, {
        minLength: 8,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
        minSymbols: 1,
    });

const frontendBaseUrl = process.env.FRONTEND_URL || "http://localhost:5173";

const setAuthCookie = (res, token) => {
    const isProduction = process.env.NODE_ENV === "production";
    res.cookie("token", token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "None" : "Lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
    });
};

const normalizeBaseUrl = (url) => String(url || '').trim().replace(/\/+$/, '');

const getOAuthRedirectBase = (req) => {
    const configuredBase = normalizeBaseUrl(process.env.BACKEND_URL || process.env.API_URL);
    if (configuredBase) return configuredBase;

    const forwardedProto = String(req?.headers?.['x-forwarded-proto'] || '').split(',')[0].trim();
    const protocol = forwardedProto || req?.protocol || 'http';
    const host = req?.get?.('host');

    if (host) return `${protocol}://${host}`;
    return "http://localhost:4000";
};

const getGoogleRedirectUri = (req) =>
    normalizeBaseUrl(process.env.GOOGLE_REDIRECT_URI) || `${getOAuthRedirectBase(req)}/api/user/auth/google/callback`;

const getFacebookRedirectUri = (req) =>
    normalizeBaseUrl(process.env.FACEBOOK_REDIRECT_URI) || `${getOAuthRedirectBase(req)}/api/user/auth/facebook/callback`;

const buildSocialRedirectUrl = (params = {}) => {
    const url = new URL('/auth/sign-in', frontendBaseUrl);
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            url.searchParams.set(key, String(value));
        }
    });
    return url.toString();
};

const randomSocialPassword = () => crypto.randomBytes(24).toString('hex') + 'Aa1!';

const getRequestIpAddress = (req) => {
    const forwardedForRaw = req?.headers?.["x-forwarded-for"];
    const forwardedFor = Array.isArray(forwardedForRaw) ? forwardedForRaw[0] : forwardedForRaw;
    const candidate = String(forwardedFor || req?.ip || req?.socket?.remoteAddress || "")
        .split(",")[0]
        .trim();

    if (!candidate) return "Unknown";
    if (candidate === "::1") return "127.0.0.1";
    if (candidate.startsWith("::ffff:")) return candidate.slice(7);
    return candidate;
};

const buildSocialPhonePlaceholder = (provider, providerId = '') => {
    const normalizedProvider = String(provider || 'social').trim().toLowerCase();
    const normalizedProviderId = String(providerId || '').trim();
    const uniqueToken = normalizedProviderId || crypto.randomBytes(8).toString('hex');
    return `${normalizedProvider}_${uniqueToken}`;
};

const normalizeSocialName = (name, fallbackEmail = '') => {
    const trimmedName = String(name || '').trim();
    if (trimmedName) return trimmedName;
    if (fallbackEmail) return fallbackEmail.split('@')[0] || 'Social User';
    return 'Social User';
};

const upsertOAuthUser = async ({ provider, providerId, email, name }) => {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const normalizedName = normalizeSocialName(name, normalizedEmail);

    let user = await userModel.findOne({
        $or: [
            ...(providerId ? [{ [`${provider}Id`]: providerId }] : []),
            ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
        ],
    });

    if (!user) {
        user = new userModel({
            name: normalizedName,
            email: normalizedEmail,
            password: randomSocialPassword(),
            phone: buildSocialPhonePlaceholder(provider, providerId),
            marketingConsent: true,
            privacyAccepted: true,
            isAccountVerified: true,
            authProvider: provider,
            [`${provider}Id`]: providerId,
            referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
        });
    } else {
        if (!user.name) user.name = normalizedName;
        if (!user.email && normalizedEmail) user.email = normalizedEmail;
        user.isAccountVerified = true;
        user.authProvider = provider;
        if (providerId) user[`${provider}Id`] = providerId;
    }

    await user.save();
    return user;
};


const CASHBACK_POINTS_CONVERSION_UNIT = 100;
const CASHBACK_CONVERSION_AMOUNT = 10;
const CASHBACK_OTP_EXPIRES_MS = 10 * 60 * 1000;
const CASHBACK_OTP_RESEND_COOLDOWN_MS = 30 * 1000;
const WELCOME_PROMO_AMOUNT = 200;

const ensureCashbackWallet = (user) => {
    user.cashbackWallet = user.cashbackWallet || {};
    user.cashbackWallet.available = Number(user.cashbackWallet.available || 0);
    user.cashbackWallet.pending = Number(user.cashbackWallet.pending || 0);
    user.cashbackWallet.withdrawn = Number(user.cashbackWallet.withdrawn || 0);
    user.cashbackWallet.totalEarned = Number(user.cashbackWallet.totalEarned || 0);
    user.cashbackHistory = user.cashbackHistory || [];
    user.cashbackWithdrawals = user.cashbackWithdrawals || [];
    user.cashbackWithdrawal2FA = user.cashbackWithdrawal2FA || {};
    return user;
};


const ensureStoreWallet = (user) => {
    user.storeWallet = user.storeWallet || {};
    user.storeWallet.balance = Math.max(0, Number(user.storeWallet.balance || 0));
    user.storeWallet.totalBalance = Math.max(0, Number(user.storeWallet.totalBalance || user.storeWallet.balance || 0));
    user.storeWallet.promoBalance = Math.max(0, Number(user.storeWallet.promoBalance || 0));
    user.storeWallet.refundBalance = Math.max(0, Number(user.storeWallet.refundBalance || 0));
    user.storeWallet.totalCredited = Math.max(0, Number(user.storeWallet.totalCredited || 0));
    user.storeWallet.totalDebited = Math.max(0, Number(user.storeWallet.totalDebited || 0));
    user.storeWallet.balance = Math.max(0, user.storeWallet.promoBalance + user.storeWallet.refundBalance);
    user.storeWallet.totalBalance = user.storeWallet.balance;
    user.storeWalletTransactions = user.storeWalletTransactions || [];
    return user;
};

const addPromoCreditToWallet = (user, amount, note, type = 'promo_credit', category = 'PROMO', description = '') => {
    ensureStoreWallet(user);
    const credit = Math.max(0, Number(amount || 0));
    if (!credit) return 0;

    user.storeWallet.promoBalance = Math.max(0, user.storeWallet.promoBalance + credit);
    user.storeWallet.balance = Math.max(0, user.storeWallet.promoBalance + user.storeWallet.refundBalance);
    user.storeWallet.totalBalance = user.storeWallet.balance;
    user.storeWallet.totalCredited = Math.max(0, user.storeWallet.totalCredited + credit);

    user.storeWalletTransactions.push({
        type,
        category,
        amount: credit,
        promoPortion: credit,
        refundPortion: 0,
        balanceAfter: user.storeWallet.balance,
        description: String(description || '').trim(),
        note: String(note || '').trim(),
    });
    return credit;
};

// ✅ REGISTER
const registerUser = async (req, res) => {
    try {
        const { name, email, phone, password, marketingConsent, privacyAccepted, referralCode, dateOfBirth } = req.body;

        // Validate consent
        if (!marketingConsent || !privacyAccepted) {
            return res.status(400).json({ message: "Consent is required" });
        }

        // Validate email/phone
        if (!email && !phone) return res.status(400).json({ message: "Email or phone is required" });
        if (email && !validator.isEmail(email)) return res.status(400).json({ message: "Invalid email" });

        // Validate password
        if (!isStrongPassword(password)) {
            return res.status(400).json({
                message: "Password must be at least 8 characters and include uppercase, lowercase, number and symbol",
            });
        }

        // Check existing user
        const existingUser = await userModel.findOne({ $or: [{ email }, { phone }] });
        if (existingUser) {
            return res.status(400).json({ message: "Email or phone already registered" });
        }

        // Handle referral
        let referrer = null;
        if (referralCode && referralCode.trim() !== '') {
            referrer = await userModel.findOne({ referralCode: referralCode.trim().toUpperCase() });
            console.log('Referrer found:', referrer ? referrer._id : 'No referrer found');
        }

        const newReferralCode = Math.random().toString(36).substring(2, 8).toUpperCase();

        // Generate unique 7-digit customer ID
        let customerId = null;
        for (let i = 0; i < 5; i++) {
            const candidate = generate7DigitId();
            const exists = await userModel.exists({ customerId: candidate });
            if (!exists) {
                customerId = candidate;
                break;
            }
        }
        if (!customerId) {
            return res.status(500).json({ success: false, message: 'Failed to generate customer ID' });
        }

        // Create new user
        const newUser = await userModel.create({
            name,
            email,
            phone,
            password,
            marketingConsent,
            privacyAccepted,
            referralCode: newReferralCode,
            referredBy: referrer ? referrer._id : null,
            dateOfBirth,
            customerId,
            isAccountVerified: false,
            verifyOtp: Math.floor(100000 + Math.random() * 900000).toString(),
            verifyOtpExpireAt: Date.now() + 10 * 60 * 1000,
        });

        console.log('New user created:', newUser._id);

        // ✅ INCREMENT REFERRER'S COUNT
        if (referrer) {
            try {
                console.log('Updating referrer count for:', referrer._id);

                // Increment the referrer's referral count
                await userModel.findByIdAndUpdate(
                    referrer._id,
                    {
                        $inc: { referralCount: 1 }
                    }
                );

                console.log(`Referral count updated. ${referrer.name} now has referralCount: ${referrer.referralCount + 1}`);

            } catch (referralUpdateError) {
                console.error('Error updating referral count:', referralUpdateError);
                // Don't fail registration if referral update fails
            }
        }

        // ✅ Always issue a 7d token and persist it in active sessions
        const token = createToken(newUser._id, newUser.tokenVersion, "7d");
        addSessionToken(newUser, token);
        await newUser.save();

        const isProduction = process.env.NODE_ENV === "production";
        res.cookie("token", token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "None" : "Lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/",
        });

        // ✅ Respond immediately to avoid timeouts
        res.status(201).json({
            success: true,
            message: "Registration successful. Please verify your email to activate your account.",
            token,
            ...(process.env.NODE_ENV !== 'production' ? { devOtp: newUser.verifyOtp } : {}),
            user: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone,
                isAccountVerified: newUser.isAccountVerified,
                referralCode: newReferralCode,
                customerId: newUser.customerId,
                referredBy: referrer ? {
                    _id: referrer._id,
                    name: referrer.name
                } : null
            },
        });

        // ✅ Send emails in background (non-blocking)
        setImmediate(async () => {
            try {
                if (newUser.email) {
                    // Send verification email
                    try {
                        await sendEmail({
                            to: newUser.email,
                            subject: "Verify your email",
                            html: EMAIL_VERIFY_TEMPLATE
                                .replace("{{otp}}", newUser.verifyOtp)
                                .replace("{{email}}", newUser.email),
                        });
                        console.log('✅ Verification email sent to:', newUser.email);
                    } catch (emailError) {
                        console.error('Failed to send verification email:', emailError);
                    }

                    // Send welcome email
                    try {
                        await sendEmail({
                            to: newUser.email,
                            subject: "Welcome to Mondal Export Zone!",
                            html: emailWrapper(
                                "Welcome to Mondal Export Zone",
                                `
                                  <p>Hi <strong>${newUser.name}</strong>,</p>
                                  <p>We're excited to have you join the <strong>Mondal Export Zone</strong> community! </p>
                                  
                                  <p>Your registration details:</p>
                                  <ul style="line-height:1.6;">
                                    <li><strong>Email:</strong> ${newUser.email}</li>
                                    <li><strong>Customer ID:</strong> ${newUser.customerId}</li>
                                    <li><strong>Your Referral Code:</strong> ${newUser.referralCode}</li>
                                  </ul>

                                  ${referrer ? `<p>You were referred by: <strong>${referrer.name}</strong></p>` : ''}

                                  <p>Meanwhile, please verify your email with the OTP we just sent you to activate your account.</p>

                                  <p>Share your referral code with friends and earn rewards when they join and make purchases!</p>

                                  <p>Thank you for choosing <strong>Mondal Export Zone</strong>.<br>
                                  – The Mondal Export Zone Team</p>
                                `
                            ),
                        });
                        console.log('✅ Welcome email sent to:', newUser.email);
                    } catch (emailError) {
                        console.error('Failed to send welcome email:', emailError);
                    }
                }

                // Send referral notification to referrer
                if (referrer && referrer.email) {
                    try {
                        await sendEmail({
                            to: referrer.email,
                            subject: "Someone used your referral code!",
                            html: emailWrapper(
                                "New Referral!",
                                `
                                <p>Hi <strong>${referrer.name}</strong>,</p>
                                <p>Great news! <strong>${newUser.name}</strong> just signed up using your referral code.</p>
                                <p>Once they make their first purchase, you'll earn reward points and coupons!</p>
                                <p><strong>Your current referral count:</strong> ${referrer.referralCount + 1}</p>
                                <p>Keep sharing your code: <strong>${referrer.referralCode}</strong></p>
                                <p>Thank you for helping grow our community!<br>
                                – The Mondal Export Zone Team</p>
                                `
                            ),
                        });
                        console.log('✅ Referral notification sent to:', referrer.email);
                    } catch (refEmailErr) {
                        console.error('Failed to send referrer notification:', refEmailErr);
                    }
                }
            } catch (bgErr) {
                console.error('Background email job error:', bgErr);
            }
        });

        return;
    } catch (error) {
        console.error('❌ Registration failed:', error.message);
        return res.status(400).json({ success: false, message: "Registration failed" });
    }
};

// ✅ LOGIN
const loginUser = async (req, res) => {
    try {
        const { email, phone, password } = req.body;

        if (!email && !phone) {
            return res.status(400).json({
                success: false,
                message: "Email or phone is required",
            });
        }

        const user = email
            ? await userModel.findOne({ email })
            : await userModel.findOne({ phone });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid credentials",
            });
        }

        // Locked / banned checks
        if (user.isLocked) {
            const token = createToken(user._id, user.tokenVersion, "1h");
            return res.status(400).json({
                success: false,
                message: "Account locked due to too many failed attempts. Reach out to Contact Support.",
                token
            });
        }

        await unbanIfExpired(user, { source: 'system', reason: 'Temporary ban expired on login attempt' });

        if (user.isBanned) {
            return res.status(403).json({
                success: false,
                banned: true,
                isBanned: true,
                message: "Your account is suspended. Please contact support.",
                reason: user.banReason || 'Account suspended by administrator',
                banType: user.banType || 'permanent',
                banExpiresAt: user.banExpiresAt || null,
            });
        }

        // Password check
        if (!user.password) {
            return res.status(400).json({ success: false, message: "Use Google/Facebook login for this account" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            user.loginAttempts = (user.loginAttempts || 0) + 1;
            if (user.loginAttempts >= 5) {
                user.isLocked = true;
            }
            await user.save();

            if (user.loginAttempts >= 10) {
                await applyUserBan({
                    userId: user._id,
                    reason: 'Automatic moderation: bot-like login activity detected.',
                    banType: 'temporary',
                    durationHours: 24,
                    source: 'auto_bot_activity',
                    metadata: { loginAttempts: user.loginAttempts },
                });
            }

            const token = createToken(user._id, user.tokenVersion, "1h");
            return res.status(400).json({
                success: false,
                message: "Invalid credentials",
                token
            });
        }

        // Reset attempts on success
        user.loginAttempts = 0;
        user.isLocked = false;

        // Ensure customerId exists for old users
        if (user.role !== 'seller' && !user.customerId) {
            for (let i = 0; i < 5; i++) {
                const candidate = generate7DigitId();
                const exists = await userModel.exists({ customerId: candidate });
                if (!exists) {
                    user.customerId = candidate;
                    break;
                }
            }
        }

        // 2FA handling
        if (user.twoFactorEnabled) {
            const otp = String(Math.floor(100000 + Math.random() * 900000));
            user.twoFactorOtp = otp;
            user.twoFactorOtpExpireAt = Date.now() + 5 * 60 * 1000;
            await user.save();

            try {
                await sendEmail({
                    to: user.email,
                    subject: "Your 2FA Code",
                    html: EMAIL_VERIFY_TEMPLATE.replace("{{otp}}", otp).replace("{{email}}", user.email),
                });
            } catch (err) {
                console.error('Failed to send 2FA email:', err);
            }

            const token = createToken(user._id, user.tokenVersion, "10m", "2fa");

            return res.status(200).json({
                success: true,
                twoFactorRequired: true,
                message: "Two-factor authentication code sent to your email",
                token,
            });
        }

        // Require email verification first
        if (!user.isAccountVerified) {
            const token = createToken(user._id, user.tokenVersion, "7d");
            addSessionToken(user, token);
            await user.save();
            const isProduction = process.env.NODE_ENV === "production";

            res.cookie("token", token, {
                httpOnly: true,
                secure: isProduction,
                sameSite: isProduction ? "None" : "Lax",
                maxAge: 7 * 24 * 60 * 60 * 1000,
                path: "/",
            });

            return res.status(400).json({
                success: false,
                emailVerified: false,
                message: "Email not verified",
                token,
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    isAccountVerified: user.isAccountVerified,
                    membershipTier: user.membershipTier,
                    customerBadge: user.customerBadge,
                    customerMembershipBadge: user.customerMembershipBadge,
                    customerId: user.customerId,
                    twoFactorEnabled: user.twoFactorEnabled,
                },
            });
        }

        // Record login history
        const ip = getRequestIpAddress(req);
        const parser = new UAParser(req.headers["user-agent"]);
        const deviceInfo = parser.getDevice();
        const device = deviceInfo.type || "desktop";

        user.loginHistory = user.loginHistory || [];
        user.loginHistory.unshift({ ip, device, loginAt: new Date() });
        user.loginHistory = user.loginHistory.slice(0, 5);

        await loginHistoryModel.create({
            userId: user._id,
            ip,
            device,
            timestamp: new Date(),
        });

        // Issue 7d token
        const token = createToken(user._id, user.tokenVersion, "7d");
        addSessionToken(user, token);
        await user.save();
        const isProduction = process.env.NODE_ENV === "production";
        res.cookie("token", token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "None" : "Lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/",
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                isAccountVerified: user.isAccountVerified,
                membershipTier: user.membershipTier,
                customerBadge: user.customerBadge,
                customerMembershipBadge: user.customerMembershipBadge,
                customerId: user.customerId,
                twoFactorEnabled: user.twoFactorEnabled,
            },
        });
    } catch (error) {
        console.error("Login failed:", error);
        return res.status(500).json({
            success: false,
            message: "Login failed",
            error: error.message,
        });
    }
};

const logoutOtherDevices = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.tokenVersion = (user.tokenVersion || 0) + 1;
        const token = createToken(user._id, user.tokenVersion);
        addSessionToken(user, token);
        await user.save();

        
        const isProduction = process.env.NODE_ENV === "production";

        res.cookie("token", token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "None" : "Lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.json({ success: true, message: 'Logged out from other devices', token });
    } catch (error) {
        console.error('Logout other devices error:', error);
        return res.status(500).json({ success: false, message: 'Failed to log out from other devices' });
    }
};

const logoutUser = (req, res) => {
    try {
        res.cookie("token", "", {
            httpOnly: true,
            secure: true,
            sameSite: "None",
            expires: new Date(0),
            path: "/",
        });

        return res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Logout failed", error: error.message });
    }
};

// ✅ ADMIN LOGIN
// controllers/userController.js

const startGoogleAuth = async (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
        return res.redirect(buildSocialRedirectUrl({ socialError: 'google_not_configured' }));
    }

    const redirectUri = getGoogleRedirectUri(req);
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile');
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'select_account');

    return res.redirect(authUrl.toString());
};

const googleAuthCallback = async (req, res) => {
    try {
        const { code } = req.query;
        if (!code) return res.redirect(buildSocialRedirectUrl({ socialError: 'google_code_missing' }));

        const clientId = process.env.GOOGLE_CLIENT_ID;
        const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
        const redirectUri = getGoogleRedirectUri(req);

        if (!clientId || !clientSecret) {
            return res.redirect(buildSocialRedirectUrl({ socialError: 'google_not_configured' }));
        }

        const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                code: String(code),
                client_id: clientId,
                client_secret: clientSecret,
                redirect_uri: redirectUri,
                grant_type: 'authorization_code',
            }),
        });

        if (!tokenResponse.ok) {
            return res.redirect(buildSocialRedirectUrl({ socialError: 'google_token_failed' }));
        }

        const tokenData = await tokenResponse.json();
        const googleUserResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });

        if (!googleUserResponse.ok) {
            return res.redirect(buildSocialRedirectUrl({ socialError: 'google_profile_failed' }));
        }

        const googleUser = await googleUserResponse.json();
        if (!googleUser?.email) {
            return res.redirect(buildSocialRedirectUrl({ socialError: 'google_email_missing' }));
        }

        const user = await upsertOAuthUser({
            provider: 'google',
            providerId: String(googleUser.id || ''),
            email: googleUser.email,
            name: googleUser.name,
        });

        const token = createToken(user._id, user.tokenVersion);
        setAuthCookie(res, token);

        return res.redirect(buildSocialRedirectUrl({ socialToken: token, provider: 'google' }));
    } catch (error) {
        if (error?.code === 11000) {
            const duplicateField = Object.keys(error?.keyPattern || {})[0] || Object.keys(error?.keyValue || {})[0] || '';
            if (duplicateField === 'phone') {
                return res.redirect(buildSocialRedirectUrl({ socialError: 'google_phone_conflict' }));
            }
        }
        return res.redirect(buildSocialRedirectUrl({ socialError: 'google_auth_failed' }));
    }
};

const startFacebookAuth = async (req, res) => {
    const appId = process.env.FACEBOOK_APP_ID;
    if (!appId) {
        return res.redirect(buildSocialRedirectUrl({ socialError: 'facebook_not_configured' }));
    }

    const redirectUri = getFacebookRedirectUri(req);
    const authUrl = new URL('https://www.facebook.com/v20.0/dialog/oauth');
    authUrl.searchParams.set('client_id', appId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('scope', 'email,public_profile');

    return res.redirect(authUrl.toString());
};

const facebookAuthCallback = async (req, res) => {
    try {
        const { code } = req.query;
        if (!code) return res.redirect(buildSocialRedirectUrl({ socialError: 'facebook_code_missing' }));

        const appId = process.env.FACEBOOK_APP_ID;
        const appSecret = process.env.FACEBOOK_APP_SECRET;
        const redirectUri = getFacebookRedirectUri(req);

        if (!appId || !appSecret) {
            return res.redirect(buildSocialRedirectUrl({ socialError: 'facebook_not_configured' }));
        }

        const tokenUrl = new URL('https://graph.facebook.com/v20.0/oauth/access_token');
        tokenUrl.searchParams.set('client_id', appId);
        tokenUrl.searchParams.set('client_secret', appSecret);
        tokenUrl.searchParams.set('redirect_uri', redirectUri);
        tokenUrl.searchParams.set('code', String(code));

        const tokenResponse = await fetch(tokenUrl);
        if (!tokenResponse.ok) {
            return res.redirect(buildSocialRedirectUrl({ socialError: 'facebook_token_failed' }));
        }

        const tokenData = await tokenResponse.json();
        const userInfoUrl = new URL('https://graph.facebook.com/me');
        userInfoUrl.searchParams.set('fields', 'id,name,email');
        userInfoUrl.searchParams.set('access_token', tokenData.access_token);

        const fbUserResponse = await fetch(userInfoUrl);
        if (!fbUserResponse.ok) {
            return res.redirect(buildSocialRedirectUrl({ socialError: 'facebook_profile_failed' }));
        }

        const fbUser = await fbUserResponse.json();
        if (!fbUser?.email) {
            return res.redirect(buildSocialRedirectUrl({ socialError: 'facebook_email_missing' }));
        }

        const user = await upsertOAuthUser({
            provider: 'facebook',
            providerId: String(fbUser.id || ''),
            email: fbUser.email,
            name: fbUser.name,
        });

        const token = createToken(user._id, user.tokenVersion);
        setAuthCookie(res, token);

        return res.redirect(buildSocialRedirectUrl({ socialToken: token, provider: 'facebook' }));
    } catch (error) {
        if (error?.code === 11000) {
            const duplicateField = Object.keys(error?.keyPattern || {})[0] || Object.keys(error?.keyValue || {})[0] || '';
            if (duplicateField === 'phone') {
                return res.redirect(buildSocialRedirectUrl({ socialError: 'facebook_phone_conflict' }));
            }
        }
        return res.redirect(buildSocialRedirectUrl({ socialError: 'facebook_auth_failed' }));
    }
};

const adminLogin = async (req, res) => {
    console.log("Admin login request:", { email: req.body.email, password: req.body.password });
    try {

        const email = String(req.body?.email || '').trim().toLowerCase();
        const password = String(req.body?.password || '');

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const managedAdmin = await userModel.findOne({ email, role: "admin" });
        if (managedAdmin) {
            const passwordMatch = await managedAdmin.comparePassword(password);
            if (!passwordMatch) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid admin credentials"
                });
            }

            if (!managedAdmin.adminLevel) {
                managedAdmin.adminLevel = "sub_admin";
                await managedAdmin.save();
            }

            const token = jwt.sign(
                {
                    id: managedAdmin._id,
                    role: "admin",
                    email: managedAdmin.email,
                    adminLevel: managedAdmin.adminLevel
                },
                process.env.JWT_SECRET,
                { expiresIn: "7d" }
            );

            res.cookie("token", token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
                maxAge: 7 * 24 * 60 * 60 * 1000,
                path: "/"
            });

            return res.json({
                success: true,
                token,
                admin: {
                    id: managedAdmin._id,
                    email: managedAdmin.email,
                    adminLevel: managedAdmin.adminLevel
                },
                message: "Admin login successful"
            });
        }

        const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
        const adminPassword = String(process.env.ADMIN_PASSWORD || '');

        if (!adminEmail || !adminPassword) {
            return res.status(500).json({
                success: false,
                message: "Server admin configuration missing"
            });
        }

        if (email !== adminEmail || password !== adminPassword) {
            return res.status(401).json({
                success: false,
                message: "Invalid admin credentials"
            });
        }

        const token = jwt.sign(
            { role: "admin", email, adminLevel: "super_admin" },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/"
        });

        return res.json({
            success: true,
            token,
            admin: {
                email,
                adminLevel: "super_admin"
            },
            message: "Admin login successful"
        });

    } catch (error) {
        console.error("Admin login error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

const listAdminAccounts = async (req, res) => {
    try {
        const admins = await userModel
            .find({ role: 'admin' })
            .select('_id name email adminLevel createdAt')
            .sort({ createdAt: -1 });

        return res.json({
            success: true,
            admins,
        });
    } catch (error) {
        console.error('List admins error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to load admin accounts' });
    }
};

const createAdminAccount = async (req, res) => {
    try {
        const name = String(req.body?.name || '').trim() || 'Admin';
        const email = String(req.body?.email || '').trim().toLowerCase();
        const password = String(req.body?.password || '');
        const adminLevel = req.body?.adminLevel === 'super_admin' ? 'super_admin' : 'sub_admin';

        if (!validator.isEmail(email)) {
            return res.status(400).json({ success: false, message: 'Valid admin email is required' });
        }

        if (!isStrongPassword(password)) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters and include uppercase, lowercase, number and symbol',
            });
        }

        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ success: false, message: 'Email is already in use' });
        }

        const phoneToken = `admin_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        const newAdmin = await userModel.create({
            name,
            email,
            phone: phoneToken,
            password,
            role: 'admin',
            adminLevel,
            marketingConsent: true,
            privacyAccepted: true,
            isAccountVerified: true,
            referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
        });

        return res.status(201).json({
            success: true,
            message: 'Admin account created successfully',
            admin: {
                _id: newAdmin._id,
                name: newAdmin.name,
                email: newAdmin.email,
                adminLevel: newAdmin.adminLevel,
            },
        });
    } catch (error) {
        console.error('Create admin error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to create admin account' });
    }
};

const deleteAdminAccount = async (req, res) => {
    try {
        const targetAdminId = String(req.params?.adminId || '');
        const targetAdmin = await userModel.findOne({ _id: targetAdminId, role: 'admin' });

        if (!targetAdmin) {
            return res.status(404).json({ success: false, message: 'Admin account not found' });
        }

        if (targetAdmin.adminLevel === 'super_admin') {
            return res.status(403).json({ success: false, message: 'Super admin account cannot be removed' });
        }

        if (String(req.user?._id || '') === targetAdminId) {
            return res.status(400).json({ success: false, message: 'You cannot remove your own account' });
        }

        await userModel.deleteOne({ _id: targetAdmin._id });

        return res.json({ success: true, message: 'Admin account removed successfully' });
    } catch (error) {
        console.error('Delete admin error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to remove admin account' });
    }
};

const DELETE_ACCOUNT_OTP_TTL_MS = 10 * 60 * 1000;
const DELETE_ACCOUNT_OTP_COOLDOWN_MS = 60 * 1000;

const sendDeleteAccountOtp = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const now = Date.now();
        const state = user.deleteAccountVerification || {};
        const lastSentAt = Number(state.lastSentAt || 0);
        const waitMs = DELETE_ACCOUNT_OTP_COOLDOWN_MS - (now - lastSentAt);

        if (waitMs > 0) {
            return res.status(429).json({
                success: false,
                message: `Please wait ${Math.ceil(waitMs / 1000)} seconds before requesting another code`,
                retryAfterSeconds: Math.ceil(waitMs / 1000),
            });
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        user.deleteAccountVerification = {
            otp,
            expiresAt: now + DELETE_ACCOUNT_OTP_TTL_MS,
            lastSentAt: now,
            verifiedAt: 0,
            attempts: 0,
        };
        await user.save();

        await sendEmail({
            to: user.email,
            subject: 'Delete Account Verification Code',
            html: EMAIL_VERIFY_TEMPLATE.replace('{{otp}}', otp).replace('{{email}}', user.email),
        });

        return res.json({
            success: true,
            message: 'Verification code sent to your email',
            expiresInSeconds: Math.floor(DELETE_ACCOUNT_OTP_TTL_MS / 1000),
            ...(process.env.NODE_ENV !== 'production' ? { devOtp: otp } : {}),
        });
    } catch (error) {
        console.error('sendDeleteAccountOtp error:', error);
        return res.status(500).json({ success: false, message: 'Failed to send verification code' });
    }
};

const verifyDeleteAccountOtp = async (req, res) => {
    try {
        const { otp } = req.body || {};
        const user = await userModel.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const state = user.deleteAccountVerification || {};
        const stateObject = typeof state?.toObject === 'function' ? state.toObject() : state;

        if (!otp || String(otp).trim().length !== 6) {
            return res.status(400).json({ success: false, message: 'A valid 6-digit code is required' });
        }

        if (!state.otp || !state.expiresAt || Number(state.expiresAt) < Date.now()) {
            return res.status(400).json({ success: false, message: 'Verification code is invalid or expired' });
        }

        if (String(state.otp) !== String(otp).trim()) {
            const attempts = Number(state.attempts || 0) + 1;
            user.deleteAccountVerification = { ...stateObject, attempts };
            await user.save();
            return res.status(400).json({ success: false, message: 'Incorrect verification code' });
        }

        user.deleteAccountVerification = {
            ...stateObject,
            verifiedAt: Date.now(),
            attempts: Number(state.attempts || 0),
        };
        await user.save();

        return res.json({ success: true, message: 'Email verified successfully for account deletion' });
    } catch (error) {
        console.error('verifyDeleteAccountOtp error:', error);
        return res.status(500).json({ success: false, message: 'Failed to verify code' });
    }
};


// ✅ SEND VERIFY OTP
const sendVerifyOtp = async (req, res) => {
    try {
        const { method } = req.body; // 'email' or 'phone'
        const userId = req.userId;
        const user = await userModel.findById(userId);

        if (!user) return res.json({ success: false, message: "User not found" });
        if (user.isAccountVerified) return res.json({ success: false, message: "Account already verified" });

        if (method === 'phone') {
            if (!user.phone) {
                return res.status(400).json({ success: false, message: 'No phone number found in your profile' });
            }
            if (!canSendSms()) {
                return res.status(503).json({ success: false, message: 'SMS service unavailable', reason: 'twilio_not_configured' });
            }
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        user.verifyOtp = otp;
        user.verifyOtpExpireAt = Date.now() + 2 * 60 * 1000;

        await user.save();

        res.json({
            success: true,
            message: method === 'phone' ? 'Verification OTP is being sent to phone' : 'Verification OTP is being sent to email',
            ...(process.env.NODE_ENV !== 'production' ? { devOtp: otp } : {})
        });

        // Send SMS/Email in background
        setImmediate(async () => {
            try {
                if (method === 'phone') {
                    if (!user.phone) return;
                    try {
                        await sendTwilioSms({
                            to: user.phone,
                            body: `Your verification code is ${otp}`,
                        });
                    } catch (smsErr) {
                        console.error('Failed to send OTP SMS:', smsErr);
                    }
                } else {
                    try {
                        await sendEmail({
                            to: user.email,
                            subject: "Account Verification OTP",
                            html: EMAIL_VERIFY_TEMPLATE.replace("{{otp}}", otp).replace("{{email}}", user.email)
                        });
                    } catch (mailErr) {
                        console.error('Failed to send verification email:', mailErr);
                    }
                }
            } catch (bgErr) {
                console.error('Background sendVerifyOtp error:', bgErr);
            }
        });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// ✅ VERIFY EMAIL
const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;

        let user = null;
        if (req.userId) {
            user = await userModel.findById(req.userId);
        } else if (email) {
            user = await userModel.findOne({ email });
        }

        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid email" });
        }

        if (
            !user.verifyOtp ||
            user.verifyOtp !== otp ||
            !user.verifyOtpExpireAt ||
            user.verifyOtpExpireAt < Date.now()
        ) {
            return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
        }

        user.isAccountVerified = true;
        user.verifyOtp = undefined;
        user.verifyOtpExpireAt = undefined;
        const token = createToken(user._id, user.tokenVersion, "7d");
        addSessionToken(user, token);
        await user.save();

        
        const isProduction = process.env.NODE_ENV === "production";
        res.cookie("token", token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "None" : "Lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/",
        });

        return res.json({
            success: true,
            message: "Email verified successfully",
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                isAccountVerified: user.isAccountVerified,
                referralCode: user.referralCode,
                customerId: user.customerId,
            },
        });
    } catch (error) {
        console.error("Error in verifyEmail:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ✅ IS AUTHENTICATED
const isAuthenticated = async (req, res) => {
    try {
        return res.json({ success: true });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ✅ SEND RESET OTP
const sendResetOtp = async (req, res) => {
    const { email, phone } = req.body;
    if (!email && !phone) return res.json({ success: false, message: "Email or phone is required" });

    try {
        const user = email ? await userModel.findOne({ email }) : await userModel.findOne({ phone });
        if (!user) return res.json({ success: false, message: "User not found" });

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        user.resetOtp = otp;
        user.resetOtpExpireAt = Date.now() + 2 * 60 * 1000;

        await user.save();

        if (email) {
            await sendEmail({
                to: user.email,
                subject: "Password Reset OTP",
                html: PASSWORD_RESET_TEMPLATE.replace("{{otp}}", otp).replace("{{email}}", user.email)
            });
            return res.json({ success: true, message: "OTP sent to your email" });
        } else {
            const smsResult = await sendTwilioSms({
                to: phone,
                body: `Your password reset code is ${otp}`,
            });
            if (!smsResult.sent) {
                return res.status(503).json({ success: false, message: "SMS service unavailable", reason: smsResult.reason });
            }
            return res.json({ success: true, message: "OTP sent to your phone" });
        }
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

// ✅ RESET PASSWORD
const changePassword = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const { currentPassword, newPassword } = req.body || {};
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, message: 'Current and new password are required' });
        }
        const match = await bcrypt.compare(currentPassword, user.password);
        if (!match) return res.status(400).json({ success: false, message: 'Current password is incorrect' });
        if (!isStrongPassword(newPassword)) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters and include uppercase, lowercase, number and symbol' });
        }
        user.password = newPassword;
        await user.save();
        return res.json({ success: true, message: 'Password changed successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to change password' });
    }
};

const resetPassword = async (req, res) => {
    const { email, phone, otp, newPassword } = req.body;

    if ((!email && !phone) || !otp || !newPassword) {
        return res.json({ success: false, message: "Email or phone, OTP, and new password are required" });
    }
    if (!isStrongPassword(newPassword)) {
        return res.status(400).json({ success: false, message: "Password must be at least 8 characters and include uppercase, lowercase, number and symbol" });
    }

    try {
        const user = email ? await userModel.findOne({ email }) : await userModel.findOne({ phone });
        if (!user) return res.json({ success: false, message: "User not found" });
        if (!user.resetOtp || user.resetOtp !== otp) return res.json({ success: false, message: "Invalid OTP" });
        if (user.resetOtpExpireAt < Date.now()) return res.json({ success: false, message: "OTP Expired" });

        user.password = newPassword;
        user.resetOtp = "";
        user.resetOtpExpireAt = 0;

        await user.save();
        return res.json({ success: true, message: "Password has been reset successfully" });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

// ✅ GET USER DATA
const getUserData = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({ success: false, message: "Unauthorized: No user ID found" });
        }

        const user = await userModel.findById(req.userId).select('-password -verifyOtp -verifyOtpExpireAt');

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (user.role !== 'seller' && !user.customerId) {
            for (let i = 0; i < 5; i++) {
                const candidate = generate7DigitId();
                const exists = await userModel.exists({ customerId: candidate });
                if (!exists) {
                    user.customerId = candidate;
                    await user.save();
                    break;
                }
            }
        }

        const badgeData = getUserBadges(user);

        return res.status(200).json({
            success: true,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                isAccountVerified: user.isAccountVerified,
                phone: user.phone || null,
                address: user.address || null,
                membershipTier: user.membershipTier,
                customerBadge: user.customerBadge,
                customerMembershipBadge: user.customerMembershipBadge,
                customerId: user.role === 'seller' ? null : (user.customerId || null),
                role: user.role,
                hasVerifiedBadge: user.hasVerifiedBadge,
                verifiedBuyerBadge: user.verifiedBuyerBadge || user.hasVerifiedBadge,
                deliveredOrdersCount: user.deliveredOrdersCount || 0,
                badgeFlags: badgeData.flags,
                badges: badgeData.badges,
            },
        });
    } catch (error) {
        console.error("Error fetching user data:", error);
        return res.status(500).json({ success: false, message: "Failed to fetch user data" });
    }
};

// ✅ GET MY PROFILE
const getMyProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });

        const badgeData = getUserBadges(user);
        const userObj = user.toObject();
        userObj.badgeFlags = badgeData.flags;
        userObj.badges = badgeData.badges;

        const seller = await Seller.findOne({ userId: user._id }).lean();
        if (seller && user.role === 'seller' && seller.status === 'approved') {
            userObj.sellerProfile = {
                sellerId: seller.sellerId || null,
                businessName: seller.businessName || "",
                businessType: seller.businessType || "",
                city: seller.city || "",
                productCategory: seller.productCategory || "",
                monthlySales: seller.monthlySales || "",
                website: seller.website || "",
                taxId: seller.taxId || "",
                businessAddress: seller.address || "",
                storeName: seller.storeSettings?.storeName || "",
                storeDescription: seller.storeSettings?.storeDescription || "",
                returnPolicy: seller.storeSettings?.returnPolicy || "",
                shippingPolicy: seller.storeSettings?.shippingPolicy || "",
                status: seller.status || "pending",
            };
        }

        res.status(200).json(userObj);
    } catch (error) {
        res.status(500).json({ message: "Error getting profile", error: error.message });
    }
};

const getLoginHistory = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId).select('loginHistory');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ loginHistory: user.loginHistory || [] });
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving login history', error: error.message });
    }
};

const updateMyProfile = async (req, res) => {
    try {
        const userId = req.userId;
        const updates = req.body || {};

        if (updates && Object.prototype.hasOwnProperty.call(updates, 'customerId')) {
            delete updates.customerId;
        }

        const normalize = (value) => (typeof value === "string" ? value.trim() : value);
        const normalizedUpdates = Object.fromEntries(
            Object.entries(updates).map(([key, value]) => [key, normalize(value)])
        );

        const allowedUserFields = ["name", "email", "address", "phone", "nid", "dateOfBirth"];
        const userUpdates = {};
        for (const field of allowedUserFields) {
            if (Object.prototype.hasOwnProperty.call(normalizedUpdates, field)) {
                userUpdates[field] = normalizedUpdates[field];
            }
        }

        if (userUpdates.email && !validator.isEmail(String(userUpdates.email))) {
            return res.status(400).json({ success: false, message: "Invalid email format" });
        }

        const phoneRegex = /^(01\d{9}|\+8801\d{9})$/;
        if (userUpdates.phone && !phoneRegex.test(String(userUpdates.phone))) {
            return res.status(400).json({ success: false, message: "Invalid phone format" });
        }

        if (userUpdates.nid && !/^\d{10,17}$/.test(String(userUpdates.nid))) {
            return res.status(400).json({ success: false, message: "NID must be 10 to 17 digits" });
        }

        if (userUpdates.email) {
            const duplicateEmail = await userModel.findOne({
                email: userUpdates.email,
                _id: { $ne: userId },
            }).select("_id");
            if (duplicateEmail) {
                return res.status(409).json({ success: false, message: "Email is already in use" });
            }
        }

        if (userUpdates.phone) {
            const duplicatePhone = await userModel.findOne({
                phone: userUpdates.phone,
                _id: { $ne: userId },
            }).select("_id");
            if (duplicatePhone) {
                return res.status(409).json({ success: false, message: "Phone is already in use" });
            }
        }

        const user = await userModel.findByIdAndUpdate(
            userId,
            userUpdates,
            { new: true, runValidators: true }
        );

        const sellerAllowedFields = ["storeDescription", "businessAddress", "taxId", "website", "storeName"];
        const hasSellerUpdates = sellerAllowedFields.some((field) =>
            Object.prototype.hasOwnProperty.call(normalizedUpdates, field)
        );

        let sellerProfile = null;
        if (hasSellerUpdates) {
            const seller = await Seller.findOne({ userId });
            if (seller) {
                if (Object.prototype.hasOwnProperty.call(normalizedUpdates, "storeDescription")) {
                    seller.storeSettings = seller.storeSettings || {};
                    seller.storeSettings.storeDescription = normalizedUpdates.storeDescription || "";
                }
                if (Object.prototype.hasOwnProperty.call(normalizedUpdates, "storeName")) {
                    seller.storeSettings = seller.storeSettings || {};
                    seller.storeSettings.storeName = normalizedUpdates.storeName || "";
                }
                if (Object.prototype.hasOwnProperty.call(normalizedUpdates, "businessAddress")) {
                    seller.address = normalizedUpdates.businessAddress || "";
                }
                if (Object.prototype.hasOwnProperty.call(normalizedUpdates, "taxId")) {
                    seller.taxId = normalizedUpdates.taxId || "";
                }
                if (Object.prototype.hasOwnProperty.call(normalizedUpdates, "website")) {
                    seller.website = normalizedUpdates.website || "";
                }
                await seller.save();
                sellerProfile = {
                    sellerId: seller.sellerId || String(seller._id),
                    businessName: seller.businessName || "",
                    businessAddress: seller.address || "",
                    storeName: seller.storeSettings?.storeName || "",
                    storeDescription: seller.storeSettings?.storeDescription || "",
                    taxId: seller.taxId || "",
                    website: seller.website || "",
                    status: seller.status || "pending",
                };
            }
        }

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const responseUser = user.toObject();
        if (sellerProfile) responseUser.sellerProfile = sellerProfile;

        res.json({ success: true, message: "Profile updated", user: responseUser });
    } catch (err) {
        console.error("Simple update error:", err);
        res.status(500).json({ success: false, message: "Server error: " + err.message });
    }
};

// Fix requestVerification
const requestVerification = async (req, res) => {
    try {
        const userId = req.userId;
        const syncResult = await syncBadgeRequestFromDeliveredOrders(userId, "manual");
        const user = await userModel.findById(userId);

        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        if (user.verifiedBuyerBadge || user.hasVerifiedBadge) {
            return res.json({ success: false, message: 'You already have a verified buyer badge' });
        }

        if ((syncResult.deliveredOrdersCount || 0) < BADGE_DELIVERED_ORDER_THRESHOLD) {
            return res.status(400).json({
                success: false,
                message: `To request a verified buyer badge you must complete delivery of at least ${BADGE_DELIVERED_ORDER_THRESHOLD} orders.`,
                deliveredOrdersCount: syncResult.deliveredOrdersCount || 0,
                requiredDeliveredOrdersCount: BADGE_DELIVERED_ORDER_THRESHOLD,
            });
        }

        if (user.verificationRequested) {
            return res.json({ success: false, message: 'Your verification request is already pending admin review' });
        }

        const secondSync = await syncBadgeRequestFromDeliveredOrders(userId, "manual");
        if (!secondSync.autoRequested) {
            return res.json({
                success: false,
                message: 'A new badge request can only be created after reaching the next 10 delivered-order milestone.',
                deliveredOrdersCount: secondSync.deliveredOrdersCount,
                milestone: secondSync.milestone,
            });
        }

        res.json({ success: true, message: 'Verification request sent and queued for admin review', requestId: secondSync.requestId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const approveVerification = async (req, res) => {
    try {
        const { requestId } = req.params;
        const request = await badgeRequestModel.findById(requestId).populate('userId');

        if (!request) return res.status(404).json({ success: false, message: 'Badge request not found' });
        if (request.status !== 'Pending') {
            return res.status(400).json({ success: false, message: 'Only pending requests can be approved' });
        }

        const user = request.userId;
        if (!user) {
            return res.status(404).json({ success: false, message: 'User associated with this badge request no longer exists' });
        }

        user.verifiedBuyerBadge = true;
        user.hasVerifiedBadge = true;
        user.verificationRequested = false;
        await user.save();

        request.status = 'Approved';
        request.rejectionReason = '';
        request.reviewedAt = new Date();
        request.reviewedBy = req.user?._id || null;
        await request.save();

        let emailSent = false;
        try {
            await sendEmail({
                to: user.email,
                subject: 'Your Verification Badge Has Been Approved',
                html: emailWrapper(
                    'Verification Approved',
                    `<p>Hello <strong>${user.name}</strong>,</p>
         <p><strong>Congratulations!</strong> Your verified buyer badge request has been approved.</p>
         <p>Your profile now displays the Verified Buyer badge.</p>`
                ),
            });
            emailSent = true;
        } catch (emailErr) {
            console.error('Failed to send approval email:', emailErr?.message || emailErr);
        }

        res.json({
            success: true,
            message: emailSent
                ? 'Badge request approved successfully and user notified'
                : 'Badge request approved, but notification email could not be sent',
            emailSent,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const rejectVerification = async (req, res) => {
    try {
        const { requestId } = req.params;
        const { reason } = req.body;
        const trimmedReason = String(reason || '').trim();
        const request = await badgeRequestModel.findById(requestId).populate('userId');

        if (!request) return res.status(404).json({ success: false, message: 'Badge request not found' });
        if (request.status !== 'Pending') {
            return res.status(400).json({ success: false, message: 'Only pending requests can be rejected' });
        }
        if (!trimmedReason) {
            return res.status(400).json({ success: false, message: 'Rejection reason is required' });
        }

        const user = request.userId;
        if (!user) {
            return res.status(404).json({ success: false, message: 'User associated with this badge request no longer exists' });
        }

        user.verificationRequested = false;
        user.verifiedBuyerBadge = false;
        user.hasVerifiedBadge = false;
        await user.save();

        request.status = 'Rejected';
        request.rejectionReason = trimmedReason;
        request.reviewedAt = new Date();
        request.reviewedBy = req.user?._id || null;
        await request.save();

        let emailSent = false;
        try {
            await sendEmail({
                to: user.email,
                subject: 'Your Verification Badge Request Was Rejected',
                html: emailWrapper(
                    'Verification Rejected',
                    `<p>Hello <strong>${user.name}</strong>,</p>
         <p>Your verified buyer badge request has been <strong>rejected</strong>.</p>
         ${request.rejectionReason ? `<p><strong>Reason:</strong> ${request.rejectionReason}</p>` : ''}
         <p>A new request will be generated automatically when you reach your next milestone of 10 additional delivered orders.</p>`
                ),
            });
            emailSent = true;
        } catch (emailErr) {
            console.error('Failed to send rejection email:', emailErr?.message || emailErr);
        }

        res.json({
            success: true,
            message: emailSent
                ? 'Verification request rejected and user notified'
                : 'Verification request rejected, but notification email could not be sent',
            emailSent,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const removeVerification = async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        user.hasVerifiedBadge = false;
        user.verifiedBuyerBadge = false;
        await user.save();

        await sendEmail({
            to: user.email,
            subject: 'Verification Badge Removed',
            html: emailWrapper(
                'Verification Badge Removed',
                `<p>Hello <strong>${user.name}</strong>,</p>
         <p>This is to inform you that your verification badge has been <strong>removed</strong> from your profile.</p>
         <p>If you have any questions or concerns, please contact our support team.</p>`
            ),
        });

        res.json({ success: true, message: 'Verification badge removed successfully and email sent' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getAllVerifiedUsers = async (req, res) => {
    try {
        const users = await userModel.find({ $or: [{ verifiedBuyerBadge: true }, { hasVerifiedBadge: true }] })
            .select('name email deliveredOrdersCount badgeRequestedAt');
        res.json({ success: true, users });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getVerificationRequests = async (req, res) => {
    try {
        const status = String(req.query.status || 'Pending');
        const filter = status.toLowerCase() === 'all' ? {} : { status };

        const requests = await badgeRequestModel
            .find(filter)
            .populate('userId', 'name email deliveredOrdersCount profileImage')
            .sort({ createdAt: -1 });

        res.json({ success: true, requests });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const banUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { reason, banType = 'temporary', durationHours = 24 } = req.body || {};

        const user = await applyUserBan({
            userId,
            reason,
            banType,
            durationHours,
            source: 'admin',
            createdBy: req.userId || null,
            metadata: { route: 'admin_manual' },
        });


        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        await sendEmail({
            to: user.email,
            subject: "Account Suspension Notice",
            html: emailWrapper(
                "Account Banned",
                `<p>Hello <strong>${user.name}</strong>,</p>
         <p>Your account has been suspended due to a policy violation.</p>
         <p><strong>Reason:</strong> ${user.banReason || 'Policy violation'}</p>
         <p><strong>Ban Type:</strong> ${user.banType === 'permanent' ? 'Permanent' : 'Temporary'}</p>
         <p><strong>Ban Expiration:</strong> ${user.banExpiresAt ? new Date(user.banExpiresAt).toUTCString() : 'Not applicable'}</p>
         <p>If you think this is a mistake, please contact support at <a href="mailto:mondalexportzone.inc.bd@gmail.com">mondalexportzone.inc.bd@gmail.com</a>.</p>`
            ),
        });

        res.json({
            success: true,
            message: "User banned successfully",
            user: {
                _id: user._id,
                isBanned: user.isBanned,
                banType: user.banType,
                banReason: user.banReason,
                banExpiresAt: user.banExpiresAt,
            },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

const unbanUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { reason } = req.body || {};

        const user = await applyUserUnban({
            userId,
            reason: reason || 'Unbanned by administrator',
            source: 'admin',
            createdBy: req.userId || null,
        });

        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        await sendEmail({
            to: user.email,
            subject: "Account Reinstated",
            html: emailWrapper(
                "Account Reinstated",
                `<p>Hello <strong>${user.name}</strong>,</p>
         <p>Your account has been reactivated and you can access all services again.</p>
         <p>If you need help, contact support.</p>`
            ),
        });

        res.json({ success: true, message: "User unbanned successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

const unlockUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        user.isLocked = false;
        user.loginAttempts = 0;
        await user.save();

        await sendEmail({
            to: user.email,
            subject: 'Account Unlocked',
            html: emailWrapper(
                'Account Unlocked',
                `<p>Hello <strong>${user.name}</strong>,</p>
         <p>Your account has been unlocked by an administrator. You may now log in.</p>`
            ),
        });

        res.json({ success: true, message: "User unlocked successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await userModel.find().select("-password").sort({ createdAt: -1 });

        await Promise.all(users.map(async (user) => {
            if (user.customerId) return;

            for (let i = 0; i < 5; i++) {
                const candidate = generate7DigitId();
                const exists = await userModel.exists({ customerId: candidate });
                if (!exists) {
                    user.customerId = candidate;
                    await user.save();
                    break;
                }
            }
        }));

        if (!users || users.length === 0) {
            return res.status(404).json({ success: false, message: "No users found" });
        }

        res.status(200).json({ success: true, users });
    } catch (error) {
        console.error("Error in getAllUsers:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

const removeUserByAdmin = async (req, res) => {
    try {
        const { userId } = req.params;

        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });
        if (user.role === 'admin') {
            return res.status(403).json({ success: false, message: "Admin accounts cannot be removed from this endpoint" });
        }

        const seller = await Seller.findOne({ userId: user._id }).select('_id userId');
        const sellerId = seller?._id || null;

        const [deletedCouponsResult, deletedReviewsResult, deletedBanHistoryResult, deletedUserResult] = await Promise.all([
            couponModel.deleteMany({ userId: user._id }),
            reviewModel.deleteMany({ userId: user._id }),
            banHistoryModel.deleteMany({ userId: user._id }),
            userModel.deleteOne({ _id: user._id }),
        ]);

        let deletedProductsResult = { deletedCount: 0 };
        let deletedSellerResult = { deletedCount: 0 };
        if (sellerId) {
            [deletedProductsResult, deletedSellerResult] = await Promise.all([
                productModel.deleteMany({ sellerId }),
                Seller.deleteOne({ _id: sellerId }),
            ]);
        }

        return res.json({
            success: true,
            message: "User removed successfully",
            cleanup: {
                deletedUsers: deletedUserResult.deletedCount || 0,
                deletedSellerProfiles: deletedSellerResult.deletedCount || 0,
                deletedSellerProducts: deletedProductsResult.deletedCount || 0,
                deletedCoupons: deletedCouponsResult.deletedCount || 0,
                deletedReviews: deletedReviewsResult.deletedCount || 0,
                deletedBanHistoryEntries: deletedBanHistoryResult.deletedCount || 0,
            },
        });
    } catch (error) {
        console.error("Error in removeUserByAdmin:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

const checkBanStatus = async (req, res, next) => {
    try {
        const user = await userModel.findById(req.user.id);
        if (user && user.isBanned) {
            return res.status(403).json({ message: 'You have been banned from accessing this website.' });
        }
        next();
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

const rateProduct = async (req, res) => {
    try {
        const { productId, rating } = req.body;
        const userId = req.userId;

        if (!productId || !rating) {
            return res.status(400).json({ message: "Product ID and rating are required" });
        }

        const product = await productModel.findById(productId);
        if (!product) return res.status(404).json({ message: "Product not found" });

        const existingRating = product.ratedBy?.find((entry) => entry.user.toString() === userId);

        if (existingRating) {
            return res.status(400).json({ message: "You already rated this product" });
        }

        product.totalRating += rating;
        product.numRating += 1;
        product.rating = product.totalRating / product.numRating;

        product.ratedBy = product.ratedBy || [];
        product.ratedBy.push({ user: userId, rating });

        await product.save();

        res.status(200).json({
            message: "Product rated successfully",
            averageRating: product.rating.toFixed(1),
        });
    } catch (err) {
        res.status(500).json({ message: "Rating failed", error: err.message });
    }
};

const getReferralInfo = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId)
            .select('referralCode referralCount referralCoupons affiliateSlug affiliateStats')
            .populate('referralCoupons', 'code discount discountType expiry');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({
            referralCode: user.referralCode,
            referralCount: user.referralCount,
            successfulReferrals: Number(user.affiliateStats?.conversions || 0),
            totalEarnings: Number(user.affiliateStats?.totalCommission || 0).toFixed(2),
            availableEarnings: Number(user.affiliateStats?.availableCommission || 0).toFixed(2),
            affiliateSlug: user.affiliateSlug || '',
            referralCoupons: user.referralCoupons || [],
        });
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving referral info' });
    }
};

const redeemLoyaltyPoints = async (req, res) => {
    try {
        const userId = req.userId;
        const { reward } = req.body;

        console.log(`[Loyalty] User ${userId} redeeming ${reward}`);

        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Track old points for logging
        const oldPoints = user.loyaltyPoints;
        console.log(`[Loyalty] User ${user.email} has ${oldPoints} points before redemption`);

        if (reward === 'discount') {
            const needed = 100;
            if (user.loyaltyPoints < needed) return res.status(400).json({ message: 'Insufficient loyalty points' });

            // Create a personal loyalty coupon
            const couponCode = `LOYAL${Date.now().toString().slice(-8)}`;
            const coupon = new couponModel({
                code: couponCode.toLowerCase(),
                discount: 10,
                discountType: 'percentage',
                description: '10% Off Loyalty Reward',
                expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
                minimumPurchase: 0,
                oncePerUser: true,
                usageLimit: 1,
                usageCount: 0,
                isPublic: false,
                isLoyalty: true,
                couponType: 'loyalty',
                userId: userId,
                isActive: true
            });

            await coupon.save();
            user.loyaltyPoints -= needed;

            // Add to user's referral coupons array
            user.referralCoupons = user.referralCoupons || [];
            user.referralCoupons.push(coupon._id);

            await user.save();
            await updateMembershipTier(user);

            console.log(`[Loyalty] Discount redeemed: ${oldPoints} -> ${user.loyaltyPoints} points`);

            return res.json({
                success: true,
                message: '10% discount coupon created! Check your personal coupons section.',
                coupon: coupon.code,
                updatedPoints: user.loyaltyPoints, // Added this
                pointsDeducted: needed,
                oldPoints: oldPoints,
                newPoints: user.loyaltyPoints
            });

        } else if (reward === 'shipping') {
            const needed = 50;
            if (user.loyaltyPoints < needed) return res.status(400).json({ message: 'Insufficient loyalty points' });

            // Check if user already has active free shipping
            const activeShipping = await couponModel.findOne({
                userId: userId,
                couponType: 'free_shipping',
                isActive: true,
                expirationDate: { $gt: new Date() }
            });

            if (activeShipping) {
                return res.status(400).json({
                    success: false,
                    message: 'You already have an active free shipping coupon'
                });
            }

            // Create a free shipping coupon instead of just setting a flag
            const couponCode = `FSHIP${Date.now().toString().slice(-8)}`;
            const freeShippingCoupon = new couponModel({
                code: couponCode.toLowerCase(),
                discount: 100, // 100% off shipping
                discountType: 'percentage',
                description: 'Free Shipping Reward',
                expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
                minimumPurchase: 0,
                oncePerUser: true,
                usageLimit: 1,
                usageCount: 0,
                isPublic: false,
                isLoyalty: true,
                couponType: 'free_shipping',
                shippingDiscount: true, // Flag for shipping discount
                userId: userId,
                isActive: true
            });

            await freeShippingCoupon.save();

            // Do NOT deduct points now; deduct when coupon is actually used on an order

            // Also add to referral coupons array
            user.referralCoupons = user.referralCoupons || [];
            user.referralCoupons.push(freeShippingCoupon._id);

            await user.save();
            await updateMembershipTier(user);

            console.log(`[Loyalty] Shipping redeemed: coupon created. Points will be deducted upon use. Current points: ${user.loyaltyPoints}`);

            return res.json({
                success: true,
                message: 'Free shipping coupon created! 50 points will be deducted when you use it on an order.',
                coupon: couponCode,
                updatedPoints: user.loyaltyPoints,
                pointsDeducted: 0,
                oldPoints: oldPoints,
                newPoints: user.loyaltyPoints
            });

        } else if (reward === 'early') {
            const needed = 200;
            if (user.loyaltyPoints < needed) return res.status(400).json({ message: 'Insufficient loyalty points' });
            user.loyaltyPoints -= needed;
            user.hasEarlyAccess = true;
            await user.save();
            await updateMembershipTier(user);

            console.log(`[Loyalty] Early access redeemed: ${oldPoints} -> ${user.loyaltyPoints} points`);

            return res.json({
                success: true,
                message: 'Early access granted! You can now shop new collections before everyone else.',
                updatedPoints: user.loyaltyPoints, // Added this
                pointsDeducted: needed,
                oldPoints: oldPoints,
                newPoints: user.loyaltyPoints
            });
        }

        res.status(400).json({ message: 'Invalid reward type' });
    } catch (error) {
        console.error('Loyalty redemption error:', error);
        res.status(500).json({ message: 'Redemption failed', error: error.message });
    }
};

const setMembershipTier = async (req, res) => {
    try {
        const { userId } = req.params;
        const { tier } = req.body;
        if (!['Silver', 'Gold', 'Platinum'].includes(tier)) {
            return res.status(400).json({ success: false, message: 'Invalid tier' });
        }
        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        user.membershipTier = tier;
        await user.save();
        return res.json({ success: true, membershipTier: user.membershipTier });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const removeUserCoupon = async (req, res) => {
    try {
        const { couponId } = req.params;
        const user = await userModel.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (!user.referralCoupons || !user.referralCoupons.some(id => id.toString() === couponId)) {
            return res.status(404).json({ message: 'Coupon not found' });
        }

        user.referralCoupons = user.referralCoupons.filter(id => id.toString() !== couponId);
        await user.save();

        return res.json({ success: true, message: 'Coupon removed' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to remove coupon', error: error.message });
    }
};

const referralEvents = (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const userId = req.userId.toString();

    const sendReward = (payload) => {
        if (payload.userId === userId) {
            res.write('event: referralReward\n');
            res.write('data: update\n\n');
        }
    };

    eventEmitter.on('referralReward', sendReward);

    req.on('close', () => {
        eventEmitter.off('referralReward', sendReward);
    });
};

const deleteAccount = async (req, res) => {
    try {
        const { password } = req.body || {};
        const user = await userModel.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (!password) {
            return res.status(400).json({ success: false, message: 'Password is required' });
        }

        const verificationState = user.deleteAccountVerification || {};
        const verifiedAt = Number(verificationState.verifiedAt || 0);
        const isDeleteVerificationValid = verifiedAt > 0 && (Date.now() - verifiedAt) <= DELETE_ACCOUNT_OTP_TTL_MS;

        if (!isDeleteVerificationValid) {
            return res.status(400).json({
                success: false,
                message: 'Email verification is required before deleting your account',
            });
        }

        if (!user.password) {
            return res.status(400).json({
                success: false,
                message: 'Password-based account deletion is unavailable for this account. Please contact support.',
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Incorrect password' });
        }

        const seller = await Seller.findOne({ userId: req.userId });
        if (seller) {
            await Promise.all([
                productModel.deleteMany({ sellerId: seller._id }),
                SellerDeletionLog.findOneAndUpdate(
                    { email: String(user.email || '').trim().toLowerCase() },
                    {
                        $set: {
                            userId: user._id,
                            reason: 'self_deleted',
                            deletedAt: new Date(),
                        }
                    },
                    { upsert: true, new: true }
                ),
            ]);

            seller.status = 'removed';
            seller.rejectionReason = 'Seller account permanently deleted by seller. To become a seller again, contact administration.';
            seller.reviewedBy = 'self';
            seller.reviewedAt = new Date();
            seller.businessName = 'Deleted Seller';
            seller.ownerName = 'Deleted Seller';
            seller.phone = 'N/A';
            seller.address = 'N/A';
            seller.city = 'N/A';
            seller.taxId = '';
            seller.monthlySales = '';
            seller.website = '';
            seller.documents = {
                businessLicense: '',
                taxIdDocument: '',
                idProof: '',
                bankStatement: ''
            };
            await seller.save();
        }

        await reviewModel.deleteMany({ userId: req.userId });
        await loginHistoryModel.deleteMany({ userId: req.userId });
        await user.deleteOne();

        res.cookie('token', '', {
            httpOnly: true,
            secure: true,
            sameSite: 'None',
            expires: new Date(0),
            path: '/',
        });

        res.json({ success: true, message: 'Account deleted permanently' });
    } catch (error) {
        console.error('Delete account error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete account', error: error.message });
    }
};

const verify2FA = async (req, res) => {
    try {
        const { otp } = req.body;
        const userId = req.userId;

        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        if (!user.twoFactorEnabled) {
            return res.status(400).json({ success: false, message: '2FA is not enabled' });
        }
        if (!user.twoFactorOtp || user.twoFactorOtpExpireAt < Date.now()) {
            return res.status(400).json({ success: false, message: 'OTP expired' });
        }
        if (user.twoFactorOtp !== otp) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        }
        user.twoFactorOtp = '';
        user.twoFactorOtpExpireAt = 0;
        const token = createToken(user._id, user.tokenVersion, '7d');
        addSessionToken(user, token);
        await user.save();

        const isProduction = process.env.NODE_ENV === 'production';
        res.cookie('token', token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'None' : 'Lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/',
        });

        return res.json({ success: true, message: '2FA verified successfully', token });
    } catch (error) {
        console.error('2FA verify error:', error);
        return res.status(500).json({ success: false, message: 'Verification failed' });
    }
};

const toggleTwoFactor = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const { enable } = req.body || {};
        if (typeof enable !== 'boolean') {
            return res.status(400).json({ success: false, message: 'Enable boolean is required' });
        }

        user.twoFactorEnabled = enable;
        if (!enable) {
            user.twoFactorOtp = '';
            user.twoFactorOtpExpireAt = 0;
        }
        await user.save();
        return res.json({ success: true, twoFactorEnabled: user.twoFactorEnabled });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update 2FA setting' });
    }
};


const getCashbackWallet = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId)
            .select('loyaltyPoints membershipTier cashbackWallet cashbackHistory cashbackWithdrawals twoFactorEnabled');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        ensureCashbackWallet(user);

        return res.json({
            success: true,
            loyaltyPoints: Number(user.loyaltyPoints || 0),
            membershipTier: user.membershipTier || 'Silver',
            twoFactorEnabled: !!user.twoFactorEnabled,
            wallet: user.cashbackWallet,
            history: user.cashbackHistory.slice(-50).reverse(),
            withdrawals: user.cashbackWithdrawals.slice(-50).reverse(),
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to load cashback wallet' });
    }
};

const convertPointsToCashback = async (req, res) => {
    try {
        const requestedPoints = Number(req.body?.points || 0);
        if (!Number.isFinite(requestedPoints) || requestedPoints < CASHBACK_POINTS_CONVERSION_UNIT) {
            return res.status(400).json({ success: false, message: `Minimum ${CASHBACK_POINTS_CONVERSION_UNIT} points required` });
        }
        if (!Number.isInteger(requestedPoints)) {
            return res.status(400).json({ success: false, message: 'Points must be a whole number' });
        }
        if (requestedPoints % CASHBACK_POINTS_CONVERSION_UNIT !== 0) {
            return res.status(400).json({ success: false, message: `Points must be in multiples of ${CASHBACK_POINTS_CONVERSION_UNIT}` });
        }

        const user = await userModel.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        ensureCashbackWallet(user);

        if (Number(user.loyaltyPoints || 0) < requestedPoints) {
            return res.status(400).json({ success: false, message: 'Insufficient loyalty points' });
        }

        const cashbackAmount = (requestedPoints / CASHBACK_POINTS_CONVERSION_UNIT) * CASHBACK_CONVERSION_AMOUNT;

        user.loyaltyPoints = Number(user.loyaltyPoints || 0) - requestedPoints;
        user.cashbackWallet.available += cashbackAmount;
        user.cashbackWallet.totalEarned += cashbackAmount;
        user.cashbackHistory.push({
            type: 'points_conversion',
            amount: cashbackAmount,
            note: `${requestedPoints} points converted to cashback`,
        });

        await updateMembershipTier(user);
        await user.save();

        return res.json({
            success: true,
            message: `Converted ${requestedPoints} points to ৳${cashbackAmount.toFixed(2)} cashback`,
            loyaltyPoints: user.loyaltyPoints,
            customerBadge: user.customerBadge,
            customerMembershipBadge: user.customerMembershipBadge,
            membershipTier: user.membershipTier,
            wallet: user.cashbackWallet,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to convert points' });
    }
};

const requestCashbackWithdrawal = async (req, res) => {
    try {
        const amount = Number(req.body?.amount || 0);
        const method = String(req.body?.method || 'bank').toLowerCase();
        const accountDetails = String(req.body?.accountDetails || '').trim();

        if (!['bank', 'bkash', 'nagad'].includes(method)) {
            return res.status(400).json({ success: false, message: 'Invalid withdrawal method' });
        }
        if (!accountDetails) {
            return res.status(400).json({ success: false, message: 'Account details are required' });
        }

        const user = await userModel.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        ensureCashbackWallet(user);

        if (!user.twoFactorEnabled) {
            return res.status(400).json({ success: false, message: 'Enable 2FA before requesting cashback withdrawal' });
        }

        if (!Number.isFinite(amount) || amount < 50) {
            return res.status(400).json({ success: false, message: 'Minimum withdrawal amount is ৳50' });
        }

        if (user.cashbackWallet.available < amount) {
            return res.status(400).json({ success: false, message: 'Insufficient cashback balance' });
        }

        const now = Date.now();
        const lastSentAt = Number(user.cashbackWithdrawal2FA?.lastSentAt || 0);
        if (lastSentAt && now - lastSentAt < CASHBACK_OTP_RESEND_COOLDOWN_MS) {
            const remainingSeconds = Math.ceil((CASHBACK_OTP_RESEND_COOLDOWN_MS - (now - lastSentAt)) / 1000);
            return res.status(429).json({ success: false, message: `Please wait ${remainingSeconds}s before requesting another OTP` });
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        user.cashbackWithdrawal2FA = {
            otp,
            expiresAt: now + CASHBACK_OTP_EXPIRES_MS,
            pendingAmount: amount,
            pendingMethod: method,
            pendingAccount: accountDetails,
            lastSentAt: now,
        };

        await user.save();

        await sendEmail({
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Cashback withdrawal verification code',
            html: EMAIL_VERIFY_TEMPLATE.replace('{{otp}}', otp).replace('{{email}}', user.email),
        });

        return res.json({ success: true, message: 'OTP sent. Verify to complete withdrawal request.' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to start withdrawal verification' });
    }
};

const verifyCashbackWithdrawal = async (req, res) => {
    try {
        const otp = String(req.body?.otp || '').trim();
        if (!otp) return res.status(400).json({ success: false, message: 'OTP is required' });

        const user = await userModel.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        ensureCashbackWallet(user);

        const state = user.cashbackWithdrawal2FA || {};
        if (!state.otp || Number(state.expiresAt || 0) < Date.now()) {
            return res.status(400).json({ success: false, message: 'OTP expired. Request a new one.' });
        }
        if (state.otp !== otp) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        }

        const amount = Number(state.pendingAmount || 0);
        if (!Number.isFinite(amount) || amount <= 0 || user.cashbackWallet.available < amount) {
            return res.status(400).json({ success: false, message: 'Invalid withdrawal request state' });
        }

        user.cashbackWallet.available -= amount;
        user.cashbackWallet.pending += amount;
        user.cashbackWithdrawals.push({
            amount,
            method: String(state.pendingMethod || 'bank'),
            accountDetails: String(state.pendingAccount || ''),
            status: 'requested',
            requestedAt: new Date(),
        });
        user.cashbackHistory.push({
            type: 'withdrawal_requested',
            amount,
            note: `Cashback withdrawal requested via ${state.pendingMethod || 'bank'}`,
        });

        user.cashbackWithdrawal2FA = {
            otp: '',
            expiresAt: 0,
            pendingAmount: 0,
            pendingMethod: 'bank',
            pendingAccount: '',
            lastSentAt: Number(state.lastSentAt || 0),
        };

        await user.save();

        return res.json({ success: true, message: 'Withdrawal request submitted for admin approval', wallet: user.cashbackWallet });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to verify withdrawal' });
    }
};

const getAdminCashbackWithdrawals = async (req, res) => {
    try {
        const status = String(req.query?.status || 'all').toLowerCase();
        const users = await userModel.find({ 'cashbackWithdrawals.0': { $exists: true } })
            .select('name email cashbackWithdrawals');

        const withdrawals = [];
        users.forEach((user) => {
            (user.cashbackWithdrawals || []).forEach((entry) => {
                const entryStatus = String(entry.status || 'requested').toLowerCase();
                if (status !== 'all' && entryStatus !== status) return;
                withdrawals.push({
                    userId: user._id,
                    userName: user.name,
                    userEmail: user.email,
                    withdrawalId: entry._id,
                    amount: Number(entry.amount || 0),
                    method: entry.method,
                    accountDetails: entry.accountDetails,
                    status: entry.status,
                    requestedAt: entry.requestedAt,
                    processedAt: entry.processedAt || null,
                    adminNote: entry.adminNote || '',
                });
            });
        });

        withdrawals.sort((a, b) => new Date(b.requestedAt || 0) - new Date(a.requestedAt || 0));
        return res.json({ success: true, count: withdrawals.length, withdrawals });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to load cashback withdrawals' });
    }
};

const updateAdminCashbackWithdrawal = async (req, res) => {
    try {
        const { userId, withdrawalId } = req.params;
        const nextStatus = String(req.body?.status || '').toLowerCase();
        const adminNote = String(req.body?.adminNote || '').trim();

        if (!['approved', 'rejected'].includes(nextStatus)) {
            return res.status(400).json({ success: false, message: 'Invalid withdrawal status' });
        }

        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        ensureCashbackWallet(user);

        const withdrawal = user.cashbackWithdrawals.id(withdrawalId);
        if (!withdrawal) return res.status(404).json({ success: false, message: 'Withdrawal not found' });
        if (withdrawal.status !== 'requested') {
            return res.status(400).json({ success: false, message: 'Only requested withdrawals can be updated' });
        }

        const amount = Number(withdrawal.amount || 0);
        if (nextStatus === 'approved') {
            user.cashbackWallet.pending = Math.max(user.cashbackWallet.pending - amount, 0);
            user.cashbackWallet.withdrawn += amount;
            user.cashbackHistory.push({ type: 'withdrawal_approved', amount, note: 'Approved by admin' });
        }
        if (nextStatus === 'rejected') {
            user.cashbackWallet.pending = Math.max(user.cashbackWallet.pending - amount, 0);
            user.cashbackWallet.available += amount;
            user.cashbackHistory.push({ type: 'withdrawal_rejected', amount, note: 'Rejected by admin and amount returned to wallet' });
        }

        withdrawal.status = nextStatus;
        withdrawal.adminNote = adminNote;
        withdrawal.processedAt = new Date();
        withdrawal.processedBy = req.user?.email || req.user?._id || 'admin';

        await user.save();
        return res.json({ success: true, message: `Withdrawal ${nextStatus}`, withdrawal, wallet: user.cashbackWallet });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update cashback withdrawal' });
    }
};


const getStoreWallet = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId).select('storeWallet storeWalletTransactions');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        ensureStoreWallet(user);
        return res.json({
            success: true,
            wallet: user.storeWallet,
            transactions: user.storeWalletTransactions.slice(-100).reverse(),
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to load wallet' });
    }
};

const claimPromoCredit = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        ensureStoreWallet(user);

        if (user.hasClaimedPromo) {
            return res.status(400).json({ success: false, message: 'Promo already claimed' });
        }

        addPromoCreditToWallet(
            user,
            WELCOME_PROMO_AMOUNT,
            'Welcome promo credit',
            'CREDIT',
            'PROMO',
            'Welcome promo credit',
        );
        user.hasClaimedPromo = true;

        await user.save();

        return res.json({
            success: true,
            message: 'Promo credit added to wallet',
            wallet: user.storeWallet,
            transaction: user.storeWalletTransactions[user.storeWalletTransactions.length - 1],
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to claim promo credit' });
    }
};

const adminCreditStoreWallet = async (req, res) => {
    try {
        const { userId } = req.params;
        const amount = Number(req.body?.amount || 0);
        const note = String(req.body?.note || 'Admin wallet credit').trim();
        if (!Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({ success: false, message: 'Valid amount is required' });
        }

        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        addPromoCreditToWallet(user, amount, note, 'admin_credit', 'ADMIN', note);
        await user.save();
        return res.json({ success: true, message: 'Wallet credited successfully', wallet: user.storeWallet });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to credit wallet' });
    }
};

const getBanHistory = async (req, res) => {
    try {
        const { userId } = req.params;
        const history = await getUserBanHistory(userId);
        return res.json({ success: true, history });
    } catch (error) {
        console.error('Error in getBanHistory:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getModerationOverview = async (req, res) => {
    try {
        const [totalUsers, currentlyBanned, recentActions] = await Promise.all([
            userModel.countDocuments(),
            userModel.countDocuments({ isBanned: true }),
            banHistoryModel.find().sort({ createdAt: -1 }).limit(20).populate('userId', 'name email').populate('createdBy', 'name email'),
        ]);

        return res.json({
            success: true,
            stats: {
                totalUsers,
                currentlyBanned,
                activeUsers: Math.max(0, totalUsers - currentlyBanned),
            },
            recentActions,
        });
    } catch (error) {
        console.error('Error in getModerationOverview:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const verifyAccount = async (req, res) => {
    try {
        const { otp } = req.body;
        const userId = req.user.id;

        const user = await userModel.findById(userId);
        if (!user) return res.status(400).json({ success: false, message: "User not found" });

        if (user.otp !== otp || user.otpExpires < Date.now()) {
            return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
        }

        user.isAccountVerified = true;
        user.otp = undefined;
        user.otpExpires = undefined;
        const token = createToken(user._id, user.tokenVersion);
        addSessionToken(user, token);
        await user.save();

        
        const isProduction = process.env.NODE_ENV === "production";
        res.cookie("token", token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "None" : "Lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.json({
            success: true,
            message: "Account verified successfully",
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                isAccountVerified: true,
            },
        });
    } catch (err) {
        console.error("Verify account error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export {
    loginUser,
    registerUser,
    startGoogleAuth,
    googleAuthCallback,
    startFacebookAuth,
    facebookAuthCallback,
    adminLogin,
    listAdminAccounts,
    createAdminAccount,
    deleteAdminAccount,
    sendVerifyOtp,
    verifyEmail,
    isAuthenticated,
    resetPassword,
    sendResetOtp,
    getUserData,
    getMyProfile,
    updateMyProfile,
    requestVerification,
    getVerificationRequests,
    approveVerification,
    rejectVerification,
    removeVerification,
    banUser,
    unbanUser,
    getBanHistory,
    getModerationOverview,
    getAllUsers,
    removeUserByAdmin,
    getAllVerifiedUsers,
    checkBanStatus,
    rateProduct,
    logoutUser,
    unlockUser,
    changePassword,
    verify2FA,
    toggleTwoFactor,
    getReferralInfo,
    redeemLoyaltyPoints,
    getLoginHistory,
    setMembershipTier,
    logoutOtherDevices,
    removeUserCoupon,
    referralEvents,
    sendDeleteAccountOtp,
    verifyDeleteAccountOtp,
    deleteAccount,
    verifyAccount,
    getCashbackWallet,
    convertPointsToCashback,
    requestCashbackWithdrawal,
    verifyCashbackWithdrawal,
    getAdminCashbackWithdrawals,
    updateAdminCashbackWithdrawal,
    getStoreWallet,
    claimPromoCredit,
    adminCreditStoreWallet,
};