import express from 'express';

import {
  loginUser,
  getUserData,
  requestVerification,
  getMyProfile,
  updateMyProfile,
  registerUser,
  adminLogin,
  listAdminAccounts,
  createAdminAccount,
  deleteAdminAccount,
  startGoogleAuth,
  googleAuthCallback,
  startFacebookAuth,
  facebookAuthCallback,
  sendVerifyOtp,
  verifyEmail,
  isAuthenticated,
  resetPassword,
  sendResetOtp,
  rateProduct,
  getReferralInfo,
  redeemLoyaltyPoints,
  getLoginHistory,
  logoutOtherDevices,
  removeUserCoupon,
  referralEvents,
  sendDeleteAccountOtp,
  verifyDeleteAccountOtp,
  deleteAccount,
  changePassword,
  verify2FA,
  toggleTwoFactor,
  getCashbackWallet,
  convertPointsToCashback,
  requestCashbackWithdrawal,
  verifyCashbackWithdrawal,
  getAdminCashbackWithdrawals,
  updateAdminCashbackWithdrawal,
  getStoreWallet,
  claimPromoCredit,
  adminCreditStoreWallet,
} from '../controllers/userController.js';

import {
  getMyNotifications,
  getMyNotificationById,
  markNotificationRead,
  markAllNotificationsRead,
  getNotificationPreferences,
  updateNotificationPreferences,
} from '../controllers/notificationController.js';

import checkBanned from '../middleware/checkBanned.js';
import userAuth from '../middleware/userAuth.js';
import requireVerified from '../middleware/requireVerified.js';
import { verifyTempToken } from '../middleware/authMiddleware.js';
import adminAuth from '../middleware/adminAuth.js';
import { requireSuperAdmin } from '../middleware/adminLevelAuth.js';

import multer from 'multer';
import userModel from '../models/userModel.js';
import { v2 as cloudinary } from 'cloudinary';
import jwt from 'jsonwebtoken';
import { createToken } from '../utils/jwt.js';

const userRouter = express.Router();

/*
=====================================
 CLOUDINARY CONFIG
=====================================
*/
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/*
=====================================
 MULTER CONFIG
=====================================
*/
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  }
});

/*
=====================================
 PUBLIC ROUTES ⭐
=====================================
*/

// Registration & Login
userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.get('/auth/google', startGoogleAuth);
userRouter.get('/auth/google/callback', googleAuthCallback);
userRouter.get('/auth/facebook', startFacebookAuth);
userRouter.get('/auth/facebook/callback', facebookAuthCallback);

// ✅ ADMIN LOGIN MUST BE PUBLIC
userRouter.post('/admin', adminLogin);
userRouter.get('/admin/accounts', adminAuth, listAdminAccounts);
userRouter.post('/admin/accounts', adminAuth, requireSuperAdmin, createAdminAccount);
userRouter.delete('/admin/accounts/:adminId', adminAuth, requireSuperAdmin, deleteAdminAccount);

// Password recovery
userRouter.post('/send-reset-otp', sendResetOtp);
userRouter.post('/reset-password', resetPassword);

/*
=====================================
 LOGOUT
=====================================
*/

// Add this after your other routes, before export default userRouter
// DEBUG ENDPOINT - Remove after fixing


userRouter.post('/logout', (req, res) => {
  const isProduction = process.env.NODE_ENV === 'production';

  res.clearCookie('token', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'None' : 'Lax',
    path: '/',
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

/*
=====================================
 REFRESH TOKEN
=====================================
*/

userRouter.post('/auth/refresh', async (req, res) => {
  try {

    const token =
      req.cookies?.token ||
      req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided"
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {

      if (error.name === 'TokenExpiredError') {
        decoded = jwt.decode(token);
      } else {
        return res.status(401).json({
          success: false,
          message: "Invalid token"
        });
      }
    }

    if (!decoded?.id) {
      return res.status(401).json({
        success: false,
        message: "Invalid token"
      });
    }

    const user = await userModel.findById(decoded.id);

    if (!user || decoded.tokenVersion !== user.tokenVersion) {
      return res.status(401).json({
        success: false,
        message: "Token expired. Please login again."
      });
    }

    const newToken = createToken(user._id, user.tokenVersion, "7d");

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("token", newToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "None" : "Lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.json({
      success: true,
      token: newToken
    });

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Token refresh failed"
    });
  }
});

/*
=====================================
 AUTH ROUTES ⭐ (MIDDLEWARE LAYER)
=====================================
*/

userRouter.post('/send-verify-otp', userAuth, sendVerifyOtp);
userRouter.post('/verify-account', userAuth, verifyEmail);
userRouter.post('/is-auth', userAuth, isAuthenticated);
userRouter.get('/login-history', userAuth, getLoginHistory);
userRouter.post('/logout-other-devices', userAuth, logoutOtherDevices);
userRouter.post('/2fa/verify', verifyTempToken, verify2FA);
userRouter.get('/cashback/wallet', userAuth, getCashbackWallet);
userRouter.post('/cashback/convert', userAuth, convertPointsToCashback);
userRouter.post('/cashback/withdraw/request', userAuth, requestCashbackWithdrawal);
userRouter.post('/cashback/withdraw/verify', userAuth, verifyCashbackWithdrawal);
userRouter.get('/admin/cashback-withdrawals', adminAuth, getAdminCashbackWithdrawals);
userRouter.put('/admin/cashback-withdrawals/:userId/:withdrawalId', adminAuth, updateAdminCashbackWithdrawal);

userRouter.get('/wallet', userAuth, getStoreWallet);
userRouter.post('/wallet/promo-credit', userAuth, claimPromoCredit);
userRouter.post('/admin/wallet/:userId/credit', adminAuth, adminCreditStoreWallet);
userRouter.get('/events', userAuth, referralEvents);
userRouter.get('/notifications', userAuth, getMyNotifications);
userRouter.get('/notifications/:id', userAuth, getMyNotificationById);
userRouter.patch('/notifications/read-all', userAuth, markAllNotificationsRead);
userRouter.patch('/notifications/:id/read', userAuth, markNotificationRead);
userRouter.get('/notification-preferences', userAuth, getNotificationPreferences);
userRouter.put('/notification-preferences', userAuth, updateNotificationPreferences);

/*
=====================================
 FILE UPLOAD
=====================================
*/

userRouter.post(
  '/upload-photo',
  userAuth,
  upload.single('profileImage'),
  async (req, res) => {

    try {

      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      if (!req.file.mimetype.startsWith('image/')) {
        return res.status(400).json({
          message: 'Only image files are allowed'
        });
      }

      const user = await userModel.findById(req.userId);

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      const result = await new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
          { folder: 'profile-images' },
          (err, result) => err ? reject(err) : resolve(result)
        );

        stream.end(req.file.buffer);
      });

      user.profileImage = result.secure_url;
      await user.save();

      res.status(200).json({
        success: true,
        profileImage: user.profileImage
      });

    } catch (err) {
      res.status(500).json({
        message: 'Error uploading photo',
        error: err.message
      });
    }
  }
);

/*
=====================================
 STATUS CHECK
=====================================
*/

userRouter.get('/status', userAuth, async (req, res) => {
  try {

    const user = await userModel.findById(req.userId);

    res.json({
      isBanned: user ? user.isBanned : false
    });

  } catch (err) {
    res.status(500).json({
      isBanned: false
    });
  }
});

/*
=====================================
 PROTECTED ROUTES ⭐⭐⭐
=====================================
*/

userRouter.use(userAuth, checkBanned, requireVerified);

userRouter.put('/update-profile', updateMyProfile);
userRouter.put('/request-verification', requestVerification);
userRouter.get('/data', getUserData);
userRouter.get('/my-account/profile', getMyProfile);
userRouter.get('/referral', getReferralInfo);
userRouter.post('/rate', rateProduct);
userRouter.post('/redeem-loyalty', redeemLoyaltyPoints);
userRouter.post('/change-password', changePassword);
userRouter.post('/2fa/toggle', toggleTwoFactor);
userRouter.delete('/coupon/:couponId', removeUserCoupon);
userRouter.post('/delete-account/send-otp', sendDeleteAccountOtp);
userRouter.post('/delete-account/verify-otp', verifyDeleteAccountOtp);
userRouter.delete('/delete-account', deleteAccount);

export default userRouter;