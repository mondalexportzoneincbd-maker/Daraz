import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import sellerModel from '../models/Seller.js';
import SellerDeletionLog from '../models/SellerDeletionLog.js';
import productModel from '../models/productModel.js';
import orderModel from '../models/orderModel.js';
import userModel from '../models/userModel.js';
import reviewModel from '../models/reviewModel.js';
import SponsoredCampaign from '../models/sponsoredCampaignModel.js';
import Category from '../models/categoryModel.js';
import { VisitorStats } from '../models/Visitor.js';
import userAuth from '../middleware/userAuth.js';  // This is userAuth, not authUser
import adminAuth from '../middleware/adminAuth.js';
import { sendTwilioSms } from '../utils/twilioService.js';
import { emitToUser } from '../utils/socketManager.js';
import { syncBadgeRequestFromDeliveredOrders } from '../utils/badgeVerification.js';
import { sendEmail } from '../config/emailService.js';


const router = express.Router();

const generate7DigitSellerId = () => String(Math.floor(Math.random() * 9000000) + 1000000);
const generate7DigitCustomerId = () => String(Math.floor(Math.random() * 9000000) + 1000000);

const ensureSellerId = async (sellerDoc) => {
  if (!sellerDoc || sellerDoc.sellerId) return sellerDoc;
  for (let i = 0; i < 5; i++) {
    const candidate = generate7DigitSellerId();
    const exists = await sellerModel.exists({ sellerId: candidate });
    if (!exists) {
      sellerDoc.sellerId = candidate;
      await sellerDoc.save();
      break;
    }
  }
  return sellerDoc;
};
const assignCustomerIdToUser = async (userId) => {
  for (let i = 0; i < 5; i++) {
    const candidate = generate7DigitCustomerId();
    const exists = await userModel.exists({ customerId: candidate });
    if (!exists) {
      await userModel.collection.updateOne(
        { _id: userId },
        { $set: { customerId: candidate } }
      );
      return candidate;
    }
  }
  return null;
};
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const normalizeStatus = (status = '') => String(status).trim().toLowerCase();
const isDeliveredStatus = (status = '') => {
  const normalized = normalizeStatus(status);
  return normalized === 'delivered' || normalized === 'delevered';
};

const isCancelledStatus = (status = '') => {
  const normalized = normalizeStatus(status);
  return normalized === 'cancelled' || normalized === 'canceled';
};

const getSellerPerformanceMetrics = async (sellerId) => {
  const products = await productModel.find({ sellerId }).select('_id averageRating soldCount');
  const productIds = products.map((product) => String(product._id));
  const productIdSet = new Set(productIds);

  const orders = productIds.length
    ? await orderModel.find({
      items: {
        $elemMatch: {
          productId: { $in: productIds }
        }
      }
    })
    : [];

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const deliverySlaMs = 3 * 24 * 60 * 60 * 1000;

  let totalSales = 0;
  let monthlyEarnings = 0;
  let pendingOrders = 0;
  let cancelledOrders = 0;
  let deliveredOrders = 0;
  let onTimeShipments = 0;

  orders.forEach((order) => {
    const sellerItems = (order.items || []).filter((item) => productIdSet.has(String(item.productId)));
    if (sellerItems.length === 0) return;

    const orderRevenue = sellerItems.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 0)), 0);
    totalSales += orderRevenue;

    if (Number(order.date || 0) >= startOfMonth) {
      monthlyEarnings += orderRevenue;
    }

    const normalizedStatus = normalizeStatus(order.status);
    if (normalizedStatus === 'order placed' || normalizedStatus === 'processing') {
      pendingOrders += 1;
    }

    if (isCancelledStatus(normalizedStatus)) {
      cancelledOrders += 1;
    }

    const deliveredEntry = (order.statusHistory || []).find((entry) => isDeliveredStatus(entry.status));
    const isDeliveredOrder = isDeliveredStatus(normalizedStatus) || Boolean(deliveredEntry);
    if (isDeliveredOrder) {
      deliveredOrders += 1;
      const deliveredAt = Number(deliveredEntry?.timestamp || order.date || 0);
      const orderedAt = Number(order.date || 0);
      if (orderedAt > 0 && deliveredAt >= orderedAt && deliveredAt - orderedAt <= deliverySlaMs) {
        onTimeShipments += 1;
      }
    }
  });

  const totalOrders = orders.length;
  const cancellationRate = totalOrders > 0 ? (cancelledOrders / totalOrders) * 100 : 0;
  const onTimeShippingRate = deliveredOrders > 0 ? (onTimeShipments / deliveredOrders) * 100 : 0;

  const approvedReviews = productIds.length
    ? await reviewModel.find({
      productId: { $in: productIds },
      moderationStatus: 'approved'
    }).select('rating')
    : [];

  const customerRating = approvedReviews.length > 0
    ? approvedReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / approvedReviews.length
    : 0;

  const qualityScore = (customerRating / 5) * 100;
  const reliabilityScore = 100 - cancellationRate;
  const sellerPerformanceScore = Math.max(
    0,
    Math.min(100, (onTimeShippingRate * 0.4) + (reliabilityScore * 0.25) + (qualityScore * 0.35))
  );

  return {
    totalSales,
    totalOrders,
    totalProducts: products.length,
    averageRating: customerRating,
    customerRating,
    pendingOrders,
    monthlyEarnings,
    onTimeShippingRate,
    cancellationRate,
    sellerPerformanceScore,
    deliveredOrders,
    cancelledOrders,
    onTimeShipments,
  };
};

const WITHDRAWAL_COMMISSION_RATE = 0.10;
const WITHDRAWAL_METHODS = ['bkash', 'nagad', 'roket', 'bank'];
const WITHDRAWAL_2FA_EXPIRES_MINUTES = 10;
const WITHDRAWAL_2FA_MAX_ATTEMPTS = 5;
const WITHDRAWAL_2FA_RESEND_COOLDOWN_SECONDS = 30;
const SELLER_EMAIL_VERIFY_EXPIRES_MINUTES = 10;
const SELLER_EMAIL_VERIFY_MAX_ATTEMPTS = 5;
const SELLER_EMAIL_VERIFY_RESEND_COOLDOWN_SECONDS = 60;

const createHash = (value = '') => crypto.createHash('sha256').update(String(value)).digest('hex');
const generateSixDigitCode = () => String(Math.floor(100000 + Math.random() * 900000));
const generateVerificationToken = () => crypto.randomBytes(24).toString('hex');
const getWithdrawal2FAState = (seller) => seller.withdrawal2FA || {};
const normalizeEmail = (value = '') => String(value).trim().toLowerCase();

const sanitizePendingWithdrawal = (pending = {}) => ({
  method: String(pending.method || '').toLowerCase(),
  accountDetails: pending.accountDetails || '',
  grossAmount: Number(pending.grossAmount || 0),
  commissionAmount: Number(pending.commissionAmount || 0),
  netAmount: Number(pending.netAmount || 0),
  requestedAt: pending.requestedAt || new Date()
});

const clearWithdrawal2FA = (seller) => {
  seller.withdrawal2FA = {
    codeHash: '',
    tokenHash: '',
    expiresAt: null,
    attempts: 0,
    lastSentAt: null,
    pendingWithdrawal: {
      method: '',
      accountDetails: '',
      grossAmount: 0,
      commissionAmount: 0,
      netAmount: 0,
      requestedAt: null
    }
  };
};


const restoreOrderStockIfCancelled = async (order) => {
  if (!order) return;

  const normalizedStatus = normalizeStatus(order.status);
  const isCancelledOrder = normalizedStatus === 'cancelled' || normalizedStatus === 'canceled';
  if (!isCancelledOrder || order.stockRestored) {
    return;
  }

  const quantityByProductId = new Map();
  (order.items || []).forEach((item) => {
    const productId = String(item.productId || '');
    if (!productId) return;
    quantityByProductId.set(productId, (quantityByProductId.get(productId) || 0) + Number(item.quantity || 0));
  });

  for (const [productId, quantity] of quantityByProductId.entries()) {
    if (quantity <= 0) continue;
    await productModel.findByIdAndUpdate(productId, { $inc: { stock: quantity } });
  }

  order.stockRestored = true;
  await order.save();
};


const settleOrderEarningsForDelivered = async (order) => {
  if (!order || !isDeliveredStatus(order.status)) {
    return;
  }

  const settledSellerIds = new Set((order.earningsSettledForSellerIds || []).map((id) => String(id)));
  const productIds = (order.items || []).map((item) => item.productId).filter(Boolean);
  if (productIds.length === 0) {
    return;
  }

  const products = await productModel.find({ _id: { $in: productIds } }).select('_id sellerId');
  const productSellerMap = new Map(products.map((product) => [String(product._id), String(product.sellerId)]));

  const earningBySellerId = new Map();
  (order.items || []).forEach((item) => {
    const sellerId = productSellerMap.get(String(item.productId));
    if (!sellerId || settledSellerIds.has(sellerId)) {
      return;
    }

    const lineAmount = Number(item.price || 0) * Number(item.quantity || 0);
    earningBySellerId.set(sellerId, (earningBySellerId.get(sellerId) || 0) + lineAmount);
  });

  for (const [sellerId, earning] of earningBySellerId.entries()) {
    if (earning > 0) {
      await sellerModel.findByIdAndUpdate(sellerId, { $inc: { totalSales: earning } });
      settledSellerIds.add(sellerId);
    }
  }

  order.earningsSettledForSellerIds = Array.from(settledSellerIds);
  await order.save();
};

const ensureStoreWallet = (user) => {
  user.storeWallet = user.storeWallet || {};
  user.storeWallet.balance = Number(user.storeWallet.balance || 0);
  user.storeWallet.promoBalance = Number(user.storeWallet.promoBalance || 0);
  user.storeWallet.refundBalance = Number(user.storeWallet.refundBalance || 0);
  user.storeWallet.totalCredited = Number(user.storeWallet.totalCredited || 0);
  user.storeWallet.totalDebited = Number(user.storeWallet.totalDebited || 0);
  user.storeWalletTransactions = user.storeWalletTransactions || [];
  return user;
};

const creditRefundToStoreWallet = (user, amount, note, orderId = null) => {
  ensureStoreWallet(user);
  const credit = Math.max(0, Number(amount || 0));
  if (credit <= 0) return 0;

  user.storeWallet.refundBalance += credit;
  user.storeWallet.balance = user.storeWallet.promoBalance + user.storeWallet.refundBalance;
  user.storeWallet.totalCredited += credit;
  user.storeWalletTransactions.push({
    type: 'refund_credit',
    amount: credit,
    promoPortion: 0,
    refundPortion: credit,
    balanceAfter: user.storeWallet.balance,
    note,
    orderId,
  });

  return credit;
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/seller-documents');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG and PDF are allowed.'), false);
    }
  }
});

router.post('/send-verification', userAuth, async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }

    const user = await userModel.findById(req.userId).select('name sellerEmailVerification');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const now = Date.now();
    const state = user.sellerEmailVerification || {};
    if (state.lastSentAt && (now - Number(state.lastSentAt)) < (SELLER_EMAIL_VERIFY_RESEND_COOLDOWN_SECONDS * 1000)) {
      const waitSeconds = Math.ceil(SELLER_EMAIL_VERIFY_RESEND_COOLDOWN_SECONDS - ((now - Number(state.lastSentAt)) / 1000));
      return res.status(429).json({
        success: false,
        message: `Please wait ${waitSeconds} second(s) before requesting another code`
      });
    }

    const code = generateSixDigitCode();
    user.sellerEmailVerification = {
      email,
      codeHash: createHash(code),
      expiresAt: now + (SELLER_EMAIL_VERIFY_EXPIRES_MINUTES * 60 * 1000),
      attempts: 0,
      lastSentAt: now,
      verified: false,
      verifiedEmail: '',
      verifiedAt: null
    };
    await user.save();

    try {
      await sendEmail({
        to: email,
        subject: '🔐 Verify Your Email - Seller Registration | YourStoreName',
        html: `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Email Verification</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
          line-height: 1.6;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          margin: 0;
          padding: 20px;
        }
        
        .container {
          max-width: 560px;
          margin: 0 auto;
          background: #ffffff;
          border-radius: 24px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
          overflow: hidden;
        }
        
        .header {
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          padding: 40px 32px;
          text-align: center;
        }
        
        .logo {
          font-size: 48px;
          margin-bottom: 16px;
        }
        
        .header h1 {
          color: white;
          font-size: 28px;
          font-weight: 700;
          margin: 0 0 8px 0;
        }
        
        .header p {
          color: rgba(255, 255, 255, 0.9);
          font-size: 16px;
          margin: 0;
        }
        
        .content {
          padding: 48px 32px;
        }
        
        .greeting {
          font-size: 18px;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 16px;
        }
        
        .message {
          color: #4b5563;
          margin-bottom: 32px;
          font-size: 16px;
        }
        
        .code-container {
          background: linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%);
          border: 2px solid #fbbf24;
          border-radius: 16px;
          padding: 32px;
          text-align: center;
          margin: 32px 0;
        }
        
        .code-label {
          font-size: 14px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 2px;
          color: #d97706;
          margin-bottom: 12px;
        }
        
        .verification-code {
          font-size: 42px;
          font-weight: 800;
          letter-spacing: 12px;
          font-family: 'Courier New', monospace;
          color: #ea580c;
          background: white;
          display: inline-block;
          padding: 16px 32px;
          border-radius: 12px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
          margin: 16px 0;
        }
        
        .expiry-info {
          font-size: 13px;
          color: #92400e;
          margin-top: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .clock-icon {
          font-size: 16px;
        }
        
        .info-box {
          background: #f3f4f6;
          border-left: 4px solid #f97316;
          padding: 20px;
          border-radius: 12px;
          margin: 32px 0;
        }
        
        .info-title {
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 12px;
          font-size: 16px;
        }
        
        .info-text {
          color: #6b7280;
          font-size: 14px;
          line-height: 1.5;
        }
        
        .info-text a {
          color: #f97316;
          text-decoration: none;
        }
        
        .info-text a:hover {
          text-decoration: underline;
        }
        
        .button {
          display: inline-block;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          padding: 14px 32px;
          border-radius: 50px;
          text-decoration: none;
          font-weight: 600;
          margin: 16px 0;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .button:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
        }
        
        .footer {
          background: #f9fafb;
          padding: 32px;
          text-align: center;
          border-top: 1px solid #e5e7eb;
        }
        
        .footer-text {
          color: #6b7280;
          font-size: 12px;
          line-height: 1.5;
          margin-bottom: 16px;
        }
        
        .social-links {
          margin: 16px 0;
        }
        
        .social-links a {
          color: #9ca3af;
          text-decoration: none;
          margin: 0 12px;
          font-size: 20px;
          transition: color 0.2s;
        }
        
        .social-links a:hover {
          color: #f97316;
        }
        
        .copyright {
          color: #9ca3af;
          font-size: 11px;
          margin-top: 16px;
        }
        
        @media (max-width: 600px) {
          .content {
            padding: 32px 24px;
          }
          
          .verification-code {
            font-size: 32px;
            letter-spacing: 8px;
            padding: 12px 24px;
          }
          
          .header h1 {
            font-size: 24px;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header Section -->
        <div class="header">
          <div class="logo">🏪</div>
          <h1>Verify Your Email Address</h1>
          <p>Complete your seller registration</p>
        </div>
        
        <!-- Content Section -->
        <div class="content">
          <div class="greeting">
            Hello ${user.name || 'Seller'}! 👋
          </div>
          
          <div class="message">
            Thank you for choosing to become a seller on our platform. To ensure the security of your account and verify your identity, please use the verification code below to complete your registration.
          </div>
          
          <!-- Verification Code Section -->
          <div class="code-container">
            <div class="code-label">Your Verification Code</div>
            <div class="verification-code">
              ${code}
            </div>
            <div class="expiry-info">
              <span class="clock-icon">⏰</span>
              <span>This code expires in <strong>${SELLER_EMAIL_VERIFY_EXPIRES_MINUTES} minutes</strong></span>
            </div>
          </div>
          
          <!-- Important Information -->
          <div class="info-box">
            <div class="info-title">📋 Important Information</div>
            <div class="info-text">
              <p>• This code is valid for <strong>${SELLER_EMAIL_VERIFY_EXPIRES_MINUTES} minutes</strong> only.</p>
              <p>• If you didn't request this verification, please ignore this email.</p>
              <p>• Never share this code with anyone, including anyone claiming to be from our support team.</p>
              <p>• For security reasons, do not forward this email to others.</p>
            </div>
          </div>
          
          <!-- Alternative Instructions -->
          <div class="info-box" style="background: #eff6ff; border-left-color: #3b82f6;">
            <div class="info-title">❓ Need Help?</div>
            <div class="info-text">
              <p>If you're having trouble verifying your email, please:</p>
              <p>• Check that you've entered the code correctly (codes are case-sensitive)</p>
              <p>• Request a new code if this one has expired</p>
              <p>• Contact our support team at <a href="mailto:seller-support@yourstore.com">seller-support@yourstore.com</a></p>
            </div>
          </div>
          
          <!-- Quick Action Button -->
          <div style="text-align: center; margin: 32px 0;">
            <a href="${process.env.FRONTEND_URL}/seller/register?email=${email}" class="button">
              Continue Registration →
            </a>
          </div>
        </div>
        
        <!-- Footer Section -->
        <div class="footer">
          <div class="footer-text">
            <strong>Why do we verify email addresses?</strong><br>
            Email verification helps us maintain a secure marketplace, prevent fraud, 
            and ensure that sellers on our platform are legitimate businesses.
          </div>
          
          <div class="social-links">
            <a href="#">📘</a>
            <a href="#">📷</a>
            <a href="#">🐦</a>
            <a href="#">💼</a>
          </div>
          
          <div class="footer-text">
            YourStoreName<br>
            123 Business Avenue, Suite 100<br>
            City, State 12345
          </div>
          
          <div class="copyright">
            © ${new Date().getFullYear()} YourStoreName. All rights reserved.<br>
            <a href="#" style="color: #9ca3af; text-decoration: none;">Privacy Policy</a> | 
            <a href="#" style="color: #9ca3af; text-decoration: none;">Terms of Service</a> | 
            <a href="#" style="color: #9ca3af; text-decoration: none;">Contact Support</a>
          </div>
        </div>
      </div>
    </body>
    </html>
  `,
        text: `
    🔐 Email Verification Required - Seller Registration
    
    Hello ${user.name || 'Seller'}!
    
    Thank you for registering as a seller on YourStoreName. Please use the verification code below to complete your registration:
    
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    
    🔑 VERIFICATION CODE: ${code}
    
    ⏰ Expires in: ${SELLER_EMAIL_VERIFY_EXPIRES_MINUTES} minutes
    
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    
    How to verify:
    1. Return to the seller registration page
    2. Enter this 6-digit code
    3. Complete your registration
    
    ⚠️ Security Notice:
    • Never share this code with anyone
    • Our support team will never ask for this code
    • If you didn't request this, please ignore this email
    
    Need assistance? Contact our seller support:
    📧 seller-support@yourstore.com
    🌐 https://yourstore.com/seller-help
    
    Thank you for choosing to sell with us!
    
    Best regards,
    The YourStoreName Team
    
    ──────────────────────────────────────────────
    YourStoreName - Empowering Sellers Worldwide
    © ${new Date().getFullYear()} YourStoreName. All rights reserved.
  `
      });
    } catch (emailError) {
      user.sellerEmailVerification = {
        email: '',
        codeHash: '',
        expiresAt: 0,
        attempts: 0,
        lastSentAt: 0,
        verified: false,
        verifiedEmail: '',
        verifiedAt: null
      };
      await user.save();
      return res.status(500).json({ success: false, message: 'Failed to send verification email. Please try again.' });
    }

    return res.json({
      success: true,
      message: 'Verification code sent to your email',
      expiresIn: SELLER_EMAIL_VERIFY_EXPIRES_MINUTES * 60
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/verify-email', userAuth, async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const code = String(req.body?.code || '').trim();

    if (!email || !code) {
      return res.status(400).json({ success: false, message: 'Email and verification code are required' });
    }

    const user = await userModel.findById(req.userId).select('sellerEmailVerification');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const state = user.sellerEmailVerification || {};
    if (!state.codeHash || !state.expiresAt || !state.email) {
      return res.status(400).json({ success: false, message: 'No pending verification found. Please request a new code.' });
    }

    if (normalizeEmail(state.email) !== email) {
      return res.status(400).json({ success: false, message: 'Email does not match the pending verification request' });
    }

    if (Number(state.expiresAt) < Date.now()) {
      user.sellerEmailVerification = {
        email: '',
        codeHash: '',
        expiresAt: 0,
        attempts: 0,
        lastSentAt: Number(state.lastSentAt || 0),
        verified: false,
        verifiedEmail: '',
        verifiedAt: null
      };
      await user.save();
      return res.status(400).json({ success: false, message: 'Verification code expired. Please request a new code.' });
    }

    const attempts = Number(state.attempts || 0);
    if (attempts >= SELLER_EMAIL_VERIFY_MAX_ATTEMPTS) {
      return res.status(429).json({ success: false, message: 'Too many failed attempts. Please request a new code.' });
    }

    if (createHash(code) !== state.codeHash) {
      user.sellerEmailVerification.attempts = attempts + 1;
      await user.save();
      const remainingAttempts = Math.max(SELLER_EMAIL_VERIFY_MAX_ATTEMPTS - Number(user.sellerEmailVerification.attempts || 0), 0);
      return res.status(400).json({
        success: false,
        message: remainingAttempts > 0
          ? `Invalid verification code. ${remainingAttempts} attempt(s) remaining.`
          : 'Too many failed attempts. Please request a new code.'
      });
    }

    user.sellerEmailVerification = {
      email: '',
      codeHash: '',
      expiresAt: 0,
      attempts: 0,
      lastSentAt: Number(state.lastSentAt || 0),
      verified: true,
      verifiedEmail: email,
      verifiedAt: new Date()
    };
    await user.save();

    return res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/seller/register
// @desc    Register as a seller
// @access  Private (any authenticated user)
router.post('/register', userAuth, upload.fields([  // Changed from authUser to userAuth
  { name: 'businessLicense', maxCount: 1 },
  { name: 'taxIdDocument', maxCount: 1 },
  { name: 'idProof', maxCount: 1 },
  { name: 'bankStatement', maxCount: 1 }
]), async (req, res) => {
  try {
    console.log('📝 Seller registration request received');
    console.log('User ID from auth:', req.userId);
    console.log('Request body:', req.body);
    console.log('Files received:', req.files ? Object.keys(req.files) : 'No files');

    // Block re-registration for users who self-deleted seller account previously
    const registrationEmail = normalizeEmail(req.body.email || '');
    if (registrationEmail) {
      const deletedBySelf = await SellerDeletionLog.findOne({ email: registrationEmail });
      if (deletedBySelf) {
        return res.status(403).json({
          success: false,
          message: 'You have deleted your own seller account. Want to become a seller again? Please contact administration.'
        });
      }
    }

    // Check if user already has a seller application
    const existingSeller = await sellerModel.findOne({ userId: req.userId });
    if (existingSeller) {
      const normalizedStatus = String(existingSeller.status || '').toLowerCase();
      if (normalizedStatus === 'removed') {
        return res.status(403).json({
          success: false,
          message: 'Your seller role has been removed by admin. Please contact administration.'
        });
      }
      return res.status(400).json({
        success: false,
        message: 'You have already applied to become a seller'
      });
    }

    // Get user details
    const user = await userModel.findById(req.userId);
    if (!user) {
      console.log('❌ User not found for ID:', req.userId);
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    console.log('✅ User found:', user.email);

    const verifiedRegistrationEmail = normalizeEmail(req.body.email || user.email);
    const emailVerificationState = user.sellerEmailVerification || {};
    const isEmailVerifiedForRegistration =
      Boolean(emailVerificationState.verified) &&
      normalizeEmail(emailVerificationState.verifiedEmail) === verifiedRegistrationEmail;

    if (!isEmailVerifiedForRegistration) {
      return res.status(400).json({
        success: false,
        message: 'Please verify your email before submitting seller registration'
      });
    }

    // Get file paths
    const documents = {};
    if (req.files) {
      if (req.files.businessLicense) {
        documents.businessLicense = 'uploads/seller-documents/' + path.basename(req.files.businessLicense[0].path);
      }
      if (req.files.taxIdDocument) {
        documents.taxIdDocument = 'uploads/seller-documents/' + path.basename(req.files.taxIdDocument[0].path);
      }
      if (req.files.idProof) {
        documents.idProof = 'uploads/seller-documents/' + path.basename(req.files.idProof[0].path);
      }
      if (req.files.bankStatement) {
        documents.bankStatement = 'uploads/seller-documents/' + path.basename(req.files.bankStatement[0].path);
      }
    }

    // Create seller application
    const seller = new sellerModel({
      userId: req.userId,
      businessName: req.body.businessName,
      businessType: req.body.businessType,
      ownerName: req.body.ownerName || user.name,
      email: req.body.email || user.email,
      phone: req.body.phone || user.phone || '',
      address: req.body.address,
      city: req.body.city,
      taxId: req.body.taxId || '',
      productCategory: req.body.productCategory,
      monthlySales: req.body.monthlySales || '',
      website: req.body.website || '',
      documents: documents,
      status: 'pending',
      blueVerifiedBadge: true
    });

    await seller.save();

    user.sellerEmailVerification = {
      email: '',
      codeHash: '',
      expiresAt: 0,
      attempts: 0,
      lastSentAt: Number(emailVerificationState.lastSentAt || 0),
      verified: false,
      verifiedEmail: '',
      verifiedAt: null
    };
    await user.save();

    if (seller.phone) {
      sendTwilioSms({
        to: seller.phone,
        body: `Hi ${seller.ownerName || seller.businessName}, your seller application is submitted and under review at Oikkora Global.`,
      }).catch((smsError) => console.error('Failed to send seller registration SMS:', smsError?.message || smsError));
    }

    // Update user's verification request status
    await userModel.findByIdAndUpdate(req.userId, {
      verificationRequested: true
    });

    res.json({
      success: true,
      message: 'Seller application submitted successfully',
      seller
    });
  } catch (error) {
    console.error('❌ Seller registration error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   GET /api/seller/status
// @desc    Get seller application status
// @access  Private (any authenticated user)
router.get('/status', userAuth, async (req, res) => {  // Changed from authUser to userAuth
  try {
    console.log('📊 Fetching seller status for user:', req.userId);

    // First check if user exists
    const user = await userModel.findById(req.userId);
    if (!user) {
      console.log('❌ User not found for ID:', req.userId);
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const seller = await sellerModel.findOne({ userId: req.userId });

    if (!seller) {
      const deletedBySelf = await SellerDeletionLog.findOne({ email: normalizeEmail(user.email) });
      return res.json({
        success: true,
        seller: null,
        status: null,
        deletedBySelf: Boolean(deletedBySelf),
        message: 'No seller application found'
      });
    }

    res.json({
      success: true,
      seller: seller,
      status: seller.status
    });
  } catch (error) {
    console.error('❌ Error fetching seller status:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/public', async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const query = { status: 'approved' };

    if (search) {
      query.$or = [
        { businessName: { $regex: search, $options: 'i' } },
        { ownerName: { $regex: search, $options: 'i' } },
        { productCategory: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } }
      ];
    }

    const sellers = await sellerModel
      .find(query)
      .select('businessName ownerName city productCategory averageRating totalReviews createdAt userId blueVerifiedBadge')
      .sort({ createdAt: -1 })
      .populate('userId', 'name')
      .lean();

    const sellerIds = sellers.map((seller) => seller._id);
    const productStats = await productModel.aggregate([
      {
        $match: {
          sellerId: { $in: sellerIds },
          isActive: true
        }
      },
      {
        $group: {
          _id: '$sellerId',
          totalProducts: { $sum: 1 }
        }
      }
    ]);

    const productCountBySeller = new Map(
      productStats.map((item) => [String(item._id), item.totalProducts])
    );

    const payload = sellers.map((seller) => ({
      _id: seller._id,
      businessName: seller.businessName,
      ownerName: seller.ownerName,
      city: seller.city,
      productCategory: seller.productCategory,
      averageRating: Number(seller.averageRating || 0),
      totalReviews: Number(seller.totalReviews || 0),
      totalProducts: Number(productCountBySeller.get(String(seller._id)) || 0),
      joinedAt: seller.createdAt,
      displayName: seller?.userId?.name || seller.ownerName || seller.businessName,
      blueVerifiedBadge: Boolean(seller.blueVerifiedBadge)
    }));

    return res.json({ success: true, sellers: payload });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/seller/public/:sellerId/products
// @desc    Public products for one approved seller
// @access  Public
router.get('/public/:sellerId/products', async (req, res) => {
  try {
    const seller = await sellerModel
      .findOne({ _id: req.params.sellerId, status: 'approved' })
      .select('businessName ownerName city productCategory averageRating totalReviews createdAt userId sellerRatings blueVerifiedBadge')
      .populate('userId', 'name')
      .lean();

    if (!seller) {
      return res.status(404).json({ success: false, message: 'Seller not found' });
    }

    const products = await productModel
      .find({ sellerId: seller._id, isActive: true, approvalStatus: 'approved' })
      .select('name description price finalPrice discountType discountPercentage discountPrice images image stock category subCategory approvalStatus')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      seller: {
        _id: seller._id,
        businessName: seller.businessName,
        ownerName: seller.ownerName,
        city: seller.city,
        productCategory: seller.productCategory,
        averageRating: Number(seller.averageRating || 0),
        totalReviews: Number(seller.totalReviews || 0),
        recentRatings: (seller.sellerRatings || [])
          .slice()
          .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
          .slice(0, 8)
          .map((entry) => ({
            userId: entry.userId,
            rating: Number(entry.rating || 0),
            comment: entry.comment || '',
            createdAt: entry.createdAt,
            updatedAt: entry.updatedAt
          })),
        joinedAt: seller.createdAt,
        displayName: seller?.userId?.name || seller.ownerName || seller.businessName,
        blueVerifiedBadge: Boolean(seller.blueVerifiedBadge)
      },
      products
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/seller/public/:sellerId/rate
// @desc    Rate a seller profile
// @access  Private
router.post('/public/:sellerId/rate', userAuth, async (req, res) => {
  try {
    const sellerId = req.params.sellerId;
    const userId = req.userId;
    const rating = Number(req.body?.rating);
    const comment = String(req.body?.comment || '').trim().slice(0, 500);

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' });
    }

    const seller = await sellerModel.findOne({ _id: sellerId, status: 'approved' });
    if (!seller) {
      return res.status(404).json({ success: false, message: 'Seller not found.' });
    }

    if (String(seller.userId) === String(userId)) {
      return res.status(400).json({ success: false, message: 'You cannot rate your own seller profile.' });
    }

    const ratings = Array.isArray(seller.sellerRatings) ? seller.sellerRatings : [];
    const existingRating = ratings.find((entry) => String(entry.userId) === String(userId));

    if (existingRating) {
      existingRating.rating = rating;
      existingRating.comment = comment;
      existingRating.updatedAt = new Date();
    } else {
      seller.sellerRatings.push({
        userId,
        rating,
        comment,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

    seller.totalReviews = seller.sellerRatings.length;
    seller.averageRating = seller.totalReviews > 0
      ? Number(
        (seller.sellerRatings.reduce((sum, entry) => sum + Number(entry.rating || 0), 0) / seller.totalReviews)
          .toFixed(2)
      )
      : 0;

    await seller.save();

    return res.json({
      success: true,
      message: existingRating ? 'Seller rating updated successfully.' : 'Seller rated successfully.',
      averageRating: seller.averageRating,
      totalReviews: seller.totalReviews
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/debug/check-applications', async (req, res) => {
  try {
    const allApplications = await sellerModel.find({});
    console.log('📊 Total applications in DB:', allApplications.length);
    console.log('Applications:', JSON.stringify(allApplications, null, 2));

    res.json({
      success: true,
      count: allApplications.length,
      applications: allApplications
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


// @route   GET /api/seller/admin/withdrawals
// @desc    Get all seller withdrawal requests (admin only)
// @access  Private/Admin
router.get('/admin/withdrawals', adminAuth, async (req, res) => {
  try {
    const statusFilter = String(req.query.status || 'all').trim().toLowerCase();

    const sellers = await sellerModel
      .find({ 'withdrawalHistory.0': { $exists: true } })
      .populate('userId', 'name email phone')
      .sort({ updatedAt: -1 });

    const withdrawals = [];
    sellers.forEach((seller) => {
      (seller.withdrawalHistory || []).forEach((withdrawal) => {
        const status = String(withdrawal.status || 'requested').toLowerCase();
        if (statusFilter !== 'all' && status !== statusFilter) {
          return;
        }

        withdrawals.push({
          withdrawalId: withdrawal._id,
          sellerId: seller._id,
          sellerUserId: seller.userId?._id || seller.userId,
          sellerName: seller.userId?.name || seller.ownerName || seller.businessName,
          sellerEmail: seller.userId?.email || seller.email,
          businessName: seller.businessName,
          method: withdrawal.method,
          accountDetails: withdrawal.accountDetails,
          grossAmount: Number(withdrawal.grossAmount || 0),
          commissionAmount: Number(withdrawal.commissionAmount || 0),
          netAmount: Number(withdrawal.netAmount || 0),
          status,
          requestedAt: withdrawal.requestedAt,
          processedAt: withdrawal.processedAt || null,
          processedBy: withdrawal.processedBy || '',
          adminNote: withdrawal.adminNote || ''
        });
      });
    });

    withdrawals.sort((a, b) => new Date(b.requestedAt || 0) - new Date(a.requestedAt || 0));

    return res.json({
      success: true,
      count: withdrawals.length,
      withdrawals
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/seller/admin/withdrawals/:sellerId/:withdrawalId
// @desc    Update withdrawal request status (admin only)
// @access  Private/Admin
router.put('/admin/withdrawals/:sellerId/:withdrawalId', adminAuth, async (req, res) => {
  try {
    const { sellerId, withdrawalId } = req.params;
    const { status, adminNote = '' } = req.body;

    const nextStatus = String(status || '').trim().toLowerCase();
    const allowedStatuses = ['approved', 'rejected', 'paid'];

    if (!allowedStatuses.includes(nextStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid withdrawal status' });
    }

    const seller = await sellerModel.findById(sellerId);
    if (!seller) {
      return res.status(404).json({ success: false, message: 'Seller not found' });
    }

    const withdrawal = seller.withdrawalHistory.id(withdrawalId);
    if (!withdrawal) {
      return res.status(404).json({ success: false, message: 'Withdrawal request not found' });
    }

    const currentStatus = String(withdrawal.status || 'requested').toLowerCase();
    if (currentStatus === 'rejected') {
      return res.status(400).json({ success: false, message: 'Rejected withdrawal cannot be updated' });
    }

    if (nextStatus === 'rejected' && currentStatus !== 'rejected') {
      seller.totalWithdrawn = Math.max(
        Number(seller.totalWithdrawn || 0) - Number(withdrawal.grossAmount || 0),
        0
      );
    }

    withdrawal.status = nextStatus;
    withdrawal.adminNote = String(adminNote || '').trim();
    withdrawal.processedAt = new Date();
    withdrawal.processedBy = req.user?.email || req.user?._id || 'admin';

    await seller.save();

    return res.json({
      success: true,
      message: 'Withdrawal request updated successfully',
      withdrawal
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/seller/admin/applications
// @desc    Get all seller applications (admin only)
// @access  Private/Admin
router.get('/admin/applications', adminAuth, async (req, res) => {
  try {
    const { status } = req.query;
    console.log('📋 Fetching seller applications with status:', status || 'all');

    const query = status && status !== 'all' ? { status } : {};

    const sellers = await sellerModel
      .find(query)
      .populate('userId', 'name email phone profileImage')
      .sort({ createdAt: -1 });

    await Promise.all(sellers.map((seller) => ensureSellerId(seller)));

    res.json({
      success: true,
      sellers
    });
  } catch (error) {
    console.error('❌ Error fetching applications:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/seller/admin/applications/:id
// @desc    Get single seller application (admin only)
// @access  Private/Admin
router.get('/admin/applications/:id', adminAuth, async (req, res) => {
  try {
    const seller = await sellerModel
      .findById(req.params.id)
      .populate('userId', 'name email phone profileImage');

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    await ensureSellerId(seller);

    res.json({
      success: true,
      seller
    });
  } catch (error) {
    console.error('❌ Error fetching application:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /api/seller/admin/review/:id
// @desc    Review seller application (admin only)
// @access  Private/Admin
router.put('/admin/review/:id', adminAuth, async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const trimmedRejectionReason = String(rejectionReason || '').trim();
    console.log(`📝 Reviewing application ${req.params.id} with status: ${status}`);

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const seller = await sellerModel.findById(req.params.id);
    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    seller.status = status;
    seller.reviewedBy = req.user?._id || 'admin'; // From adminAuth middleware
    seller.reviewedAt = new Date();

    if (status === 'rejected') {
      seller.rejectionReason = trimmedRejectionReason;
    } else {
      seller.rejectionReason = '';
    }

    await seller.save();


    if (seller.phone) {
      const statusMessage = status === 'approved'
        ? `Congratulations! Your seller account for ${seller.businessName} has been approved.`
         : `Your seller application for ${seller.businessName} was rejected.${trimmedRejectionReason ? ` Reason: ${trimmedRejectionReason}` : ''}`;

      sendTwilioSms({
        to: seller.phone,
        body: `Oikkora Global: ${statusMessage}`
      }).catch((smsError) => console.error('Failed to send seller review SMS:', smsError?.message || smsError));
    }

    // If approved, update user role to seller
    if (status === 'approved') {
      await userModel.findByIdAndUpdate(seller.userId, {
        role: 'seller',
        hasVerifiedBadge: true,
        verificationRequested: true
      });
      await userModel.collection.updateOne(
        { _id: seller.userId },
        { $unset: { customerId: "" } }
      );
    }

    // If rejected, update user's verification request status
    if (status === 'rejected') {
      await userModel.findByIdAndUpdate(seller.userId, {
        verificationRequested: false
      });
    }

    emitToUser(String(seller.userId), 'seller:status_updated', {
      sellerId: String(seller._id),
      status: seller.status,
      reviewedAt: seller.reviewedAt
    });

    res.json({
      success: true,
      message: `Application ${status} successfully`,
      seller
    });
  } catch (error) {
    console.error('❌ Error reviewing application:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


router.put('/admin/deactivate/:id', adminAuth, async (req, res) => {
  try {
    const { reason = '' } = req.body || {};
    const seller = await sellerModel.findById(req.params.id);
    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found'
      });
    }

    const [updatedProductsResult, updatedCampaignsResult] = await Promise.all([
      productModel.updateMany({ sellerId: seller._id }, { $set: { isActive: false } }),
      SponsoredCampaign.updateMany(
        { sellerId: seller.userId, status: { $in: ['pending', 'active'] } },
        { $set: { status: 'closed' } }
      ),
    ]);

    await userModel.findByIdAndUpdate(seller.userId, {
      role: 'user',
      hasVerifiedBadge: false,
      verificationRequested: false
    });

    await assignCustomerIdToUser(seller.userId);
    seller.status = 'inactive';
    seller.rejectionReason = String(reason || 'Seller role deactivated by admin').trim();
    seller.reviewedBy = req.user?._id || 'admin';
    seller.reviewedAt = new Date();
    await seller.save();

    emitToUser(String(seller.userId), 'seller:status_updated', {
      sellerId: String(seller._id),
      status: seller.status,
      reviewedAt: seller.reviewedAt
    });

    res.json({
      success: true,
      message: 'Seller role deactivated successfully',
      cleanup: {
        deactivatedProducts: updatedProductsResult.modifiedCount || 0,
        closedSponsoredCampaigns: updatedCampaignsResult.modifiedCount || 0,
      }
    });
  } catch (error) {
    console.error('❌ Error deactivating seller role:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.delete('/admin/remove/:id', adminAuth, async (req, res) => {
  try {
    const { reason = '' } = req.body || {};
    const seller = await sellerModel.findById(req.params.id);
    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found'
      });
    }

    await Promise.all([
      productModel.updateMany({ sellerId: seller._id }, { $set: { isActive: false } }),
      SponsoredCampaign.updateMany(
        { sellerId: seller.userId, status: { $in: ['pending', 'active'] } },
        { $set: { status: 'closed' } }
      ),
      userModel.findByIdAndUpdate(seller.userId, {
        role: 'user',
        hasVerifiedBadge: false,
        verificationRequested: false
      }),
    ]);

    await assignCustomerIdToUser(seller.userId);
    seller.status = 'removed';
    seller.rejectionReason = String(reason || 'Seller role removed by admin').trim();
    seller.reviewedBy = req.user?._id || 'admin';
    seller.reviewedAt = new Date();
    await seller.save();

    emitToUser(String(seller.userId), 'seller:status_updated', {
      sellerId: String(seller._id),
      status: seller.status,
      reviewedAt: seller.reviewedAt
    });

    return res.json({
      success: true,
      message: 'Seller removed successfully'
    });
  } catch (error) {
    console.error('❌ Error removing seller role:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.delete('/admin/remove/:id/purge', adminAuth, async (req, res) => {
  try {
    const seller = await sellerModel.findById(req.params.id);
    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found'
      });
    }

    const normalizedSellerEmail = normalizeEmail(seller.email || '');

    const [deletedProducts, deletedCampaigns, deletedSeller] = await Promise.all([
      productModel.deleteMany({ sellerId: seller._id }),
      SponsoredCampaign.deleteMany({ sellerId: seller.userId }),
      sellerModel.deleteOne({ _id: seller._id }),
    ]);

    await userModel.findByIdAndUpdate(seller.userId, {
      role: 'user',
      hasVerifiedBadge: false,
      verificationRequested: false
    });

    await assignCustomerIdToUser(seller.userId);
    const deletionLogFilter = normalizedSellerEmail
      ? { email: normalizedSellerEmail }
      : { userId: seller.userId };
    const deletedSellerDeletionLog = await SellerDeletionLog.deleteOne(deletionLogFilter);

    return res.json({
      success: true,
      message: 'Seller data deleted permanently. User can apply as seller again.',
      cleanup: {
        deletedSellerProfiles: deletedSeller.deletedCount || 0,
        deletedProducts: deletedProducts.deletedCount || 0,
        deletedSponsoredCampaigns: deletedCampaigns.deletedCount || 0,
        deletedSelfDeletionBlocks: deletedSellerDeletionLog.deletedCount || 0,
      }
    });
  } catch (error) {
    console.error('❌ Error permanently deleting seller:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.put('/admin/activate/:id', adminAuth, async (req, res) => {
  try {
    const seller = await sellerModel.findById(req.params.id);
    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found'
      });
    }
    if (seller.status === 'removed') {
      return res.status(400).json({
        success: false,
        message: 'Removed sellers cannot be reactivated'
      });
    }

    seller.status = 'approved';
    seller.rejectionReason = '';
    seller.reviewedBy = req.user?._id || 'admin';
    seller.reviewedAt = new Date();
    await seller.save();

    await Promise.all([
      userModel.findByIdAndUpdate(seller.userId, {
        role: 'seller',
        hasVerifiedBadge: true,
        verificationRequested: true
      }),
      userModel.collection.updateOne(
        { _id: seller.userId },
        { $unset: { customerId: "" } }
      ),
      productModel.updateMany({ sellerId: seller._id }, { $set: { isActive: true } })
    ]);

    emitToUser(String(seller.userId), 'seller:status_updated', {
      sellerId: String(seller._id),
      status: seller.status,
      reviewedAt: seller.reviewedAt
    });

    return res.json({
      success: true,
      message: 'Seller activated successfully',
      seller,
    });
  } catch (error) {
    console.error('❌ Error activating seller:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


// @route   GET /api/seller/dashboard
// @desc    Get seller dashboard data
// @access  Private (Seller only)
router.get('/dashboard', userAuth, async (req, res) => {  // Changed from authUser to userAuth
  try {
    const seller = await sellerModel.findOne({ userId: req.userId });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found'
      });
    }

    if (seller.status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'Seller account not approved yet'
      });
    }

    // Get user data
    const user = await userModel.findById(req.userId).select('name email role');

    const stats = await getSellerPerformanceMetrics(seller._id);

    res.json({
      success: true,
      dashboard: {
        seller,
        user,
        stats
      }
    });
  } catch (error) {
    console.error('❌ Error fetching dashboard:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/stats', userAuth, async (req, res) => {
  try {
    const seller = await sellerModel.findOne({ userId: req.userId });

    if (!seller || seller.status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'Seller not approved'
      });
    }

    const stats = await getSellerPerformanceMetrics(seller._id);
    res.json({ success: true, stats });
  } catch (error) {
    console.error('❌ Error fetching seller stats:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/orders', userAuth, async (req, res) => {
  try {
    const seller = await sellerModel.findOne({ userId: req.userId });

    if (!seller || seller.status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'Seller not approved'
      });
    }

    const sellerProducts = await productModel.find({ sellerId: seller._id }).select('_id');
    const productIds = sellerProducts.map((product) => String(product._id));
    const productIdSet = new Set(productIds);
    const sellerIdString = String(seller._id);

    const orderFilter = {
      items: {
        $elemMatch: {
          $or: [
            { sellerId: sellerIdString },
            ...(productIds.length ? [{ productId: { $in: productIds } }] : []),
          ],
        },
      },
    };

    const orders = await orderModel.find(orderFilter).sort({ date: -1 });
    if (!orders.length) {
      return res.json({ success: true, orders: [] });
    }

    const customerIds = [...new Set(orders.map((order) => String(order.userId)).filter(Boolean))];
    const customers = await userModel
      .find({ _id: { $in: customerIds } })
      .select('_id name email phone customerId');
    const customerMap = new Map(customers.map((customer) => [String(customer._id), customer]));

    const formattedOrders = orders.map((order) => {
      const sellerItems = (order.items || []).filter((item) => {
        if (!item) return false;
        if (item.sellerId && String(item.sellerId) === sellerIdString) return true;
        return productIdSet.has(String(item.productId));
      });
      const sellerAmount = sellerItems.reduce(
        (sum, item) => sum + (Number(item.price) * Number(item.quantity || 0)),
        0
      );
      const customer = customerMap.get(String(order.userId));

      return {
        _id: order._id,
        userId: order.userId,
        customer: customer
          ? {
            _id: customer._id,
            name: customer.name,
            email: customer.email,
            phone: customer.phone || '',
            customerId: customer.customerId || null,
          }
          : null,
        status: order.status,
        payment: order.payment,
        paymentMethod: order.paymentMethod,
        date: order.date,
        address: order.address,
        sellerItems,
        sellerAmount,
        statusHistory: order.statusHistory || []
      };
    });

    res.json({ success: true, orders: formattedOrders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/returns', userAuth, async (req, res) => {
  try {
    const seller = await sellerModel.findOne({ userId: req.userId });

    if (!seller || seller.status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'Seller not approved'
      });
    }

    const sellerIdString = String(seller._id);
    const orders = await orderModel.find({
      returnRequests: {
        $elemMatch: { sellerId: sellerIdString }
      }
    }).sort({ date: -1 });

    if (!orders.length) {
      return res.json({ success: true, returns: [] });
    }

    const customerIds = [...new Set(orders.map((order) => String(order.userId)).filter(Boolean))];
    const customers = await userModel
      .find({ _id: { $in: customerIds } })
      .select('_id name email phone customerId');
    const customerMap = new Map(customers.map((customer) => [String(customer._id), customer]));

    const returns = [];
    orders.forEach((order) => {
      const customer = customerMap.get(String(order.userId));
      const relevantRequests = (order.returnRequests || []).filter(
        (request) => String(request.sellerId) === sellerIdString
      );

      relevantRequests.forEach((request) => {
        const item = (order.items || []).find((it) => String(it._id) === String(request.itemId));
        returns.push({
          _id: request._id,
          orderId: order.orderId || order._id,
          itemName: item?.name || 'Product',
          itemImage: Array.isArray(item?.image) ? item.image[0] : '',
          ...request.toObject(),
          customer: customer ? {
            _id: customer._id,
            name: customer.name,
            email: customer.email,
            phone: customer.phone || '',
            customerId: customer.customerId || null
          } : null
        });
      });
    });

    return res.json({ success: true, returns });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/orders/:id/status', userAuth, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required' });
    }

    const seller = await sellerModel.findOne({ userId: req.userId });
    if (!seller || seller.status !== 'approved') {
      return res.status(403).json({ success: false, message: 'Seller not approved' });
    }

    const sellerProducts = await productModel.find({ sellerId: seller._id }).select('_id');
    const productIdSet = new Set(sellerProducts.map((product) => String(product._id)));

    const order = await orderModel.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const hasSellerItem = (order.items || []).some((item) => productIdSet.has(String(item.productId)));
    if (!hasSellerItem) {
      return res.status(403).json({ success: false, message: 'Order does not contain your products' });
    }

    order.status = status;
    order.statusHistory.push({ status, timestamp: Date.now() });

    const normalizedStatus = normalizeStatus(status);
    if ((normalizedStatus === 'cancelled' || normalizedStatus === 'returned') && order.walletPayment?.used && !order.walletRefunded) {
      const orderUser = await userModel.findById(order.userId);
      if (orderUser) {
        const refundAmount = Number(order.walletPayment.amount || order.amount || 0);
        creditRefundToStoreWallet(orderUser, refundAmount, `Refund for order ${order._id}`, order._id);
        await orderUser.save();
        order.walletRefunded = true;
      }
    }

    await order.save();

    await restoreOrderStockIfCancelled(order);
    await settleOrderEarningsForDelivered(order);
    await syncBadgeRequestFromDeliveredOrders(order.userId);

    res.json({ success: true, message: 'Order status updated', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/earnings', userAuth, async (req, res) => {
  try {
    const seller = await sellerModel.findOne({ userId: req.userId });

    if (!seller || seller.status !== 'approved') {
      return res.status(403).json({ success: false, message: 'Seller not approved' });
    }

    const sellerProducts = await productModel.find({ sellerId: seller._id }).select('_id');
    const productIdSet = new Set(sellerProducts.map((product) => String(product._id)));

    if (productIdSet.size === 0) {
      return res.json({
        success: true,
        earnings: {
          total: Number(seller.totalSales || 0),
          available: Number((seller.totalSales || 0) - (seller.totalWithdrawn || 0)),
          pending: 0,
          withdrawn: Number(seller.totalWithdrawn || 0)
        }
      });
    }

    const orders = await orderModel.find({
      items: {
        $elemMatch: {
          productId: { $in: Array.from(productIdSet) }
        }
      }
    }).select('items status');

    let pending = 0;
    orders.forEach((order) => {
      if (isDeliveredStatus(order.status)) {
        return;
      }

      const sellerItems = (order.items || []).filter((item) => productIdSet.has(String(item.productId)));
      pending += sellerItems.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 0)), 0);
    });

    const total = Number(seller.totalSales || 0);
    const withdrawn = Number(seller.totalWithdrawn || 0);

    res.json({
      success: true,
      earnings: {
        total,
        available: Math.max(total - withdrawn, 0),
        pending,
        withdrawn
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


router.get('/analytics/dashboard', userAuth, async (req, res) => {
  try {
    const seller = await sellerModel.findOne({ userId: req.userId });

    if (!seller || seller.status !== 'approved') {
      return res.status(403).json({ success: false, message: 'Seller not approved' });
    }

    const sellerProducts = await productModel.find({ sellerId: seller._id }).select('_id name');
    const productIdSet = new Set(sellerProducts.map((product) => String(product._id)));

    if (productIdSet.size === 0) {
      return res.json({
        success: true,
        analytics: {
          revenueChart: [],
          conversionRate: { percentage: 0, orders: 0, visits: 0 },
          bestSellingProducts: [],
          customerInsights: {
            totalCustomers: 0,
            repeatCustomers: 0,
            repeatCustomerRate: 0,
            averageOrderValue: 0,
            topLocations: []
          }
        }
      });
    }

    const orders = await orderModel.find({
      items: {
        $elemMatch: {
          productId: { $in: Array.from(productIdSet) }
        }
      }
    }).select('items userId status date address');

    const revenueByDate = new Map();
    const productStats = new Map();
    const customerOrderCounts = new Map();
    const locationCounts = new Map();

    let sellerRevenueTotal = 0;
    let sellerOrderCount = 0;

    orders.forEach((order) => {
      const sellerItems = (order.items || []).filter((item) => productIdSet.has(String(item.productId)));
      if (sellerItems.length === 0) return;

      const sellerOrderRevenue = sellerItems.reduce(
        (sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 0)),
        0
      );

      const date = new Date(order.date || Date.now()).toISOString().slice(0, 10);
      revenueByDate.set(date, Number((revenueByDate.get(date) || 0) + sellerOrderRevenue));

      sellerRevenueTotal += sellerOrderRevenue;
      sellerOrderCount += 1;

      const customerId = String(order.userId || 'guest');
      customerOrderCounts.set(customerId, (customerOrderCounts.get(customerId) || 0) + 1);

      const location = order.address?.city || order.address?.state || order.address?.country || 'Unknown';
      locationCounts.set(location, (locationCounts.get(location) || 0) + 1);

      sellerItems.forEach((item) => {
        const key = String(item.productId);
        const existing = productStats.get(key) || {
          productId: key,
          name: item.name || 'Unnamed Product',
          unitsSold: 0,
          revenue: 0
        };

        existing.unitsSold += Number(item.quantity || 0);
        existing.revenue += Number(item.price || 0) * Number(item.quantity || 0);
        productStats.set(key, existing);
      });
    });

    const revenueChart = Array.from(revenueByDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-30)
      .map(([date, revenue]) => ({ date, revenue: Number(revenue.toFixed(2)) }));

    const bestSellingProducts = Array.from(productStats.values())
      .sort((a, b) => (b.unitsSold - a.unitsSold) || (b.revenue - a.revenue))
      .slice(0, 5)
      .map((item) => ({
        ...item,
        revenue: Number(item.revenue.toFixed(2))
      }));

    const totalCustomers = customerOrderCounts.size;
    const repeatCustomers = Array.from(customerOrderCounts.values()).filter((count) => count > 1).length;
    const repeatCustomerRate = totalCustomers > 0 ? (repeatCustomers / totalCustomers) * 100 : 0;
    const averageOrderValue = sellerOrderCount > 0 ? sellerRevenueTotal / sellerOrderCount : 0;

    const topLocations = Array.from(locationCounts.entries())
      .map(([location, orders]) => ({ location, orders }))
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 4);

    const visitorStats = await VisitorStats.findOne().sort({ lastUpdated: -1 }).lean();
    const visits = Number(visitorStats?.totalVisits || visitorStats?.uniqueVisitors || 0);
    const conversionRate = visits > 0 ? (sellerOrderCount / visits) * 100 : 0;

    return res.json({
      success: true,
      analytics: {
        revenueChart,
        conversionRate: {
          percentage: Number(conversionRate.toFixed(2)),
          orders: sellerOrderCount,
          visits
        },
        bestSellingProducts,
        customerInsights: {
          totalCustomers,
          repeatCustomers,
          repeatCustomerRate: Number(repeatCustomerRate.toFixed(2)),
          averageOrderValue: Number(averageOrderValue.toFixed(2)),
          topLocations
        }
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});


router.get('/withdrawals', userAuth, async (req, res) => {
  try {
    const seller = await sellerModel.findOne({ userId: req.userId }).select('withdrawalHistory');

    if (!seller) {
      return res.status(404).json({ success: false, message: 'Seller not found' });
    }

    const withdrawals = (seller.withdrawalHistory || [])
      .map((item) => ({
        _id: item._id,
        method: item.method,
        accountDetails: item.accountDetails,
        grossAmount: Number(item.grossAmount || 0),
        commissionAmount: Number(item.commissionAmount || 0),
        netAmount: Number(item.netAmount || 0),
        status: String(item.status || 'requested').toLowerCase(),
        requestedAt: item.requestedAt,
        processedAt: item.processedAt || null,
        processedBy: item.processedBy || '',
        adminNote: item.adminNote || ''
      }))
      .sort((a, b) => new Date(b.requestedAt || 0) - new Date(a.requestedAt || 0));

    return res.json({ success: true, withdrawals });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});



const requestWithdrawal = async (req, res) => {
  try {
    const { method, accountDetails = '' } = req.body;

    if (!WITHDRAWAL_METHODS.includes(String(method || '').toLowerCase())) {
      return res.status(400).json({ success: false, message: 'Invalid withdrawal method' });
    }

    const seller = await sellerModel.findOne({ userId: req.userId });
    if (!seller || seller.status !== 'approved') {
      return res.status(403).json({ success: false, message: 'Seller not approved' });
    }

    if (!seller.email) {
      return res.status(400).json({ success: false, message: 'Seller email is required for withdrawal 2FA' });
    }

    const total = Number(seller.totalSales || 0);
    const withdrawn = Number(seller.totalWithdrawn || 0);
    const grossAmount = Math.max(total - withdrawn, 0);

    if (grossAmount <= 0) {
      return res.status(400).json({ success: false, message: 'No available balance to withdraw' });
    }

    const now = new Date();
    const state = getWithdrawal2FAState(seller);
    if (state.lastSentAt) {
      const diffSeconds = (now.getTime() - new Date(state.lastSentAt).getTime()) / 1000;
      if (diffSeconds < WITHDRAWAL_2FA_RESEND_COOLDOWN_SECONDS) {
        return res.status(429).json({
          success: false,
          message: `Please wait ${Math.ceil(WITHDRAWAL_2FA_RESEND_COOLDOWN_SECONDS - diffSeconds)} seconds before requesting a new code`
        });
      }
    }

    const commissionAmount = Number((grossAmount * WITHDRAWAL_COMMISSION_RATE).toFixed(2));
    const netAmount = Number((grossAmount - commissionAmount).toFixed(2));

    const code = generateSixDigitCode();
    const verificationToken = generateVerificationToken();
    const expiresAt = new Date(Date.now() + (WITHDRAWAL_2FA_EXPIRES_MINUTES * 60 * 1000));

    seller.withdrawal2FA = {
      codeHash: createHash(code),
      tokenHash: createHash(verificationToken),
      expiresAt,
      attempts: 0,
      lastSentAt: now,
      pendingWithdrawal: {
        method: String(method).toLowerCase(),
        accountDetails,
        grossAmount,
        commissionAmount,
        netAmount,
        requestedAt: now
      }
    };

    await seller.save();

    const businessLabel = seller.businessName || seller.ownerName || 'Seller';
    const expiryLabel = `${WITHDRAWAL_2FA_EXPIRES_MINUTES} minutes`;

    try {
      await sendEmail({
        to: seller.email,
        subject: 'Withdrawal verification code (2FA)',
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2937;">
            <h2 style="margin-bottom: 8px;">Withdrawal verification required</h2>
            <p>Hello ${businessLabel},</p>
            <p>We received a withdrawal request from your seller account. Use this one-time code to continue:</p>
            <p style="font-size: 30px; letter-spacing: 6px; font-weight: 700; margin: 14px 0;">${code}</p>
            <p>This code expires in <strong>${expiryLabel}</strong> and can only be used once.</p>
            <p>If you did not request this withdrawal, please secure your account immediately.</p>
          </div>
        `,
        text: `Withdrawal verification code: ${code}. This code expires in ${expiryLabel}.`
      });
    } catch (mailError) {
      clearWithdrawal2FA(seller);
      await seller.save();
      return res.status(500).json({ success: false, message: 'Failed to send verification code. Please try again.' });
    }

    return res.json({
      success: true,
      requires2FA: true,
      verificationToken,
      expiresIn: WITHDRAWAL_2FA_EXPIRES_MINUTES * 60,
      message: 'Verification code sent to your email. Enter the code to complete withdrawal.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const verifyWithdrawal = async (req, res) => {
  try {
    const { verificationToken, code } = req.body;

    if (!verificationToken || !code) {
      return res.status(400).json({ success: false, message: 'Verification token and code are required' });
    }

    const seller = await sellerModel.findOne({ userId: req.userId });
    if (!seller || seller.status !== 'approved') {
      return res.status(403).json({ success: false, message: 'Seller not approved' });
    }

    const state = getWithdrawal2FAState(seller);
    if (!state.codeHash || !state.tokenHash || !state.expiresAt) {
      return res.status(400).json({ success: false, message: 'No pending withdrawal verification found' });
    }

    if (createHash(verificationToken) !== state.tokenHash) {
      return res.status(401).json({ success: false, message: 'Invalid verification session' });
    }

    if (new Date(state.expiresAt).getTime() < Date.now()) {
      clearWithdrawal2FA(seller);
      await seller.save();
      return res.status(400).json({ success: false, message: 'Verification code has expired. Please request withdrawal again.' });
    }

    const attempts = Number(state.attempts || 0);
    if (attempts >= WITHDRAWAL_2FA_MAX_ATTEMPTS) {
      clearWithdrawal2FA(seller);
      await seller.save();
      return res.status(429).json({ success: false, message: 'Too many failed attempts. Please request a new code.' });
    }

    if (createHash(String(code).trim()) !== state.codeHash) {
      seller.withdrawal2FA.attempts = attempts + 1;
      await seller.save();
      const remainingAttempts = Math.max(WITHDRAWAL_2FA_MAX_ATTEMPTS - seller.withdrawal2FA.attempts, 0);
      return res.status(400).json({
        success: false,
        message: remainingAttempts > 0
          ? `Invalid verification code. ${remainingAttempts} attempt(s) remaining.`
          : 'Too many failed attempts. Please request a new code.'
      });
    }

    const pending = sanitizePendingWithdrawal(state.pendingWithdrawal || {});
    if (!WITHDRAWAL_METHODS.includes(pending.method) || pending.grossAmount <= 0) {
      clearWithdrawal2FA(seller);
      await seller.save();
      return res.status(400).json({ success: false, message: 'Pending withdrawal request is invalid. Please try again.' });
    }

    const total = Number(seller.totalSales || 0);
    const withdrawn = Number(seller.totalWithdrawn || 0);
    const available = Math.max(total - withdrawn, 0);

    if (available + 0.0001 < pending.grossAmount) {
      clearWithdrawal2FA(seller);
      await seller.save();
      return res.status(400).json({ success: false, message: 'Insufficient available balance. Please refresh and try again.' });
    }

    seller.totalWithdrawn = Number((withdrawn + pending.grossAmount).toFixed(2));
    seller.withdrawalHistory.push({
      method: pending.method,
      accountDetails: pending.accountDetails,
      grossAmount: pending.grossAmount,
      commissionAmount: pending.commissionAmount,
      netAmount: pending.netAmount,
      status: 'requested',
      requestedAt: pending.requestedAt || new Date()
    });

    clearWithdrawal2FA(seller);
    await seller.save();

    return res.json({
      success: true,
      message: 'Withdrawal request submitted successfully',
      withdrawal: {
        method: pending.method,
        grossAmount: pending.grossAmount,
        commissionAmount: pending.commissionAmount,
        netAmount: pending.netAmount
      },
      earnings: {
        total,
        pending: 0,
        withdrawn: Number(seller.totalWithdrawn || 0),
        available: Math.max(total - Number(seller.totalWithdrawn || 0), 0)
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

router.post('/withdraw', userAuth, requestWithdrawal);
router.post('/withdraw-request', userAuth, requestWithdrawal);
router.post('/withdraw/verify', userAuth, verifyWithdrawal);

router.get('/products', userAuth, async (req, res) => {
  try {
    const seller = await sellerModel.findOne({ userId: req.userId });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found'
      });
    }

    if (seller.status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'Seller not approved'
      });
    }

    const products = await productModel.find({
      sellerId: seller._id
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      products
    });

  } catch (error) {
    console.error('Seller products error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


router.post(
  "/products",
  userAuth,
  upload.array("images", 5),
  async (req, res) => {
    try {
      const seller = await sellerModel.findOne({
        userId: req.userId
      });

      if (!seller) {
        return res.status(404).json({
          success: false,
          message: "Seller not found"
        });
      }

      if (seller.status !== "approved") {
        return res.status(403).json({
          success: false,
          message: "Seller not approved"
        });
      }

      const {
        name,
        description,
        price,
        category,
        subCategory,
        stock,
        discountType = 'none',
        discountPrice,
        discountPercentage
      } = req.body;

      if (!name || !description || !price || !category) {
        return res.status(400).json({
          success: false,
          message: "Required fields missing"
        });
      }

      const basePrice = Number(price);
      if (Number.isNaN(basePrice) || basePrice <= 0) {
        return res.status(400).json({
          success: false,
          message: "Price must be a positive number"
        });
      }

      const activeCategories = await Category.find({ isActive: true });
      const selectedCategory = activeCategories.find(
        (item) => item.name.toLowerCase() === String(category).toLowerCase()
      );

      if (!selectedCategory) {
        return res.status(400).json({
          success: false,
          message: "Invalid category"
        });
      }

      let resolvedSubCategory = subCategory?.trim() || '';
      if (resolvedSubCategory) {
        const alreadyExists = selectedCategory.subcategories.some(
          (sub) => sub.name.toLowerCase() === resolvedSubCategory.toLowerCase()
        );

        if (!alreadyExists) {
          selectedCategory.subcategories.push({
            name: resolvedSubCategory,
            slug: resolvedSubCategory
              .toLowerCase()
              .trim()
              .replace(/&/g, 'and')
              .replace(/[^a-z0-9\s-]/g, '')
              .replace(/\s+/g, '-')
              .replace(/-+/g, '-')
          });
          await selectedCategory.save();
        }
      }

      let normalizedDiscountType = ['none', 'price', 'percentage'].includes(discountType)
        ? discountType
        : 'none';
      let resolvedDiscountPrice = null;
      let resolvedDiscountPercentage = null;
      let finalPrice = basePrice;

      if (normalizedDiscountType === 'price') {
        resolvedDiscountPrice = Number(discountPrice);
        if (Number.isNaN(resolvedDiscountPrice) || resolvedDiscountPrice <= 0 || resolvedDiscountPrice >= basePrice) {
          return res.status(400).json({
            success: false,
            message: "Discount price must be greater than 0 and less than the original price"
          });
        }
        finalPrice = resolvedDiscountPrice;
      }

      if (normalizedDiscountType === 'percentage') {
        resolvedDiscountPercentage = Number(discountPercentage);
        if (Number.isNaN(resolvedDiscountPercentage) || resolvedDiscountPercentage <= 0 || resolvedDiscountPercentage >= 100) {
          return res.status(400).json({
            success: false,
            message: "Discount percentage must be between 1 and 99"
          });
        }
        finalPrice = Number((basePrice - (basePrice * resolvedDiscountPercentage) / 100).toFixed(2));
      }

      // ⭐ Convert images to public URL
      const images = req.files?.map(file =>
        `/uploads/seller-documents/${file.filename}`
      ) || [];

      const product = new productModel({
        name,
        description,
        price: basePrice,
        finalPrice,
        discountType: normalizedDiscountType,
        discountPrice: resolvedDiscountPrice,
        discountPercentage: resolvedDiscountPercentage,
        isFlashSale: normalizedDiscountType !== 'none',
        category: selectedCategory.name,
        subCategory: resolvedSubCategory || undefined,
        stock: Number(stock) || 0,
        images,
        sellerId: seller._id,
        approvalStatus: 'pending',
        approvalNote: '',
        approvedAt: null
      });

      await product.save();

      res.json({
        success: true,
        message: "Product added successfully",
        product
      });

    } catch (error) {
      console.error("Upload error:", error);

      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

router.put(
  "/products/:id",
  userAuth,
  upload.array("images", 5),
  async (req, res) => {

    try {

      const seller = await sellerModel.findOne({
        userId: req.userId
      });

      if (!seller || seller.status !== "approved") {
        return res.status(403).json({
          success: false,
          message: "Seller not approved"
        });
      }

      const product = await productModel.findOne({
        _id: req.params.id,
        sellerId: seller._id
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found"
        });
      }

      // Update fields
      const {
        name,
        description,
        price,
        category,
        subCategory,
        stock,
        discountType,
        discountPrice,
        discountPercentage
      } = req.body;

      if (name) product.name = name;
      if (description) product.description = description;

      if (price !== undefined) {
        const basePrice = Number(price);
        if (Number.isNaN(basePrice) || basePrice <= 0) {
          return res.status(400).json({ success: false, message: 'Price must be a positive number' });
        }
        product.price = basePrice;
      }

      if (category) {
        const activeCategories = await Category.find({ isActive: true });
        const selectedCategory = activeCategories.find(
          (item) => item.name.toLowerCase() === String(category).toLowerCase()
        );

        if (!selectedCategory) {
          return res.status(400).json({ success: false, message: 'Invalid category' });
        }

        product.category = selectedCategory.name;

        const resolvedSubCategory = subCategory?.trim() || '';
        if (resolvedSubCategory) {
          const alreadyExists = selectedCategory.subcategories.some(
            (sub) => sub.name.toLowerCase() === resolvedSubCategory.toLowerCase()
          );

          if (!alreadyExists) {
            selectedCategory.subcategories.push({
              name: resolvedSubCategory,
              slug: resolvedSubCategory
                .toLowerCase()
                .trim()
                .replace(/&/g, 'and')
                .replace(/[^a-z0-9\s-]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-')
            });
            await selectedCategory.save();
          }
          product.subCategory = resolvedSubCategory;
        }
      } else if (subCategory !== undefined) {
        product.subCategory = subCategory?.trim() || '';
      }

      if (stock !== undefined) product.stock = Number(stock) || 0;

      if (discountType !== undefined || discountPrice !== undefined || discountPercentage !== undefined || price !== undefined) {
        const basePrice = Number(product.price);
        const existingDiscountType = product.discountType || 'none';
        const existingDiscountPrice = product.discountPrice;
        const existingDiscountPercentage = product.discountPercentage;

        const normalizedDiscountType = ['none', 'price', 'percentage'].includes(discountType || existingDiscountType)
          ? (discountType || existingDiscountType)
          : 'none';

        product.discountType = normalizedDiscountType;
        product.discountPrice = null;
        product.discountPercentage = null;
        product.finalPrice = basePrice;

        if (normalizedDiscountType === 'price') {
          const resolvedDiscountPrice = Number(discountPrice ?? existingDiscountPrice);
          if (Number.isNaN(resolvedDiscountPrice) || resolvedDiscountPrice <= 0 || resolvedDiscountPrice >= basePrice) {
            return res.status(400).json({ success: false, message: 'Discount price must be greater than 0 and less than the original price' });
          }
          product.discountPrice = resolvedDiscountPrice;
          product.finalPrice = resolvedDiscountPrice;
        }

        if (normalizedDiscountType === 'percentage') {
          const resolvedDiscountPercentage = Number(discountPercentage ?? existingDiscountPercentage);
          if (Number.isNaN(resolvedDiscountPercentage) || resolvedDiscountPercentage <= 0 || resolvedDiscountPercentage >= 100) {
            return res.status(400).json({ success: false, message: 'Discount percentage must be between 1 and 99' });
          }
          product.discountPercentage = resolvedDiscountPercentage;
          product.finalPrice = Number((basePrice - (basePrice * resolvedDiscountPercentage) / 100).toFixed(2));
        }
        product.isFlashSale = normalizedDiscountType !== 'none';
      }

      // Image update
      const images = req.files?.map(file =>
        `/uploads/seller-documents/${file.filename}`
      ) || [];
      product.images = images;
      await product.save();

      res.json({
        success: true,
        message: "Product updated successfully",
        product
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

router.delete("/products/:id", userAuth, async (req, res) => {

  try {

    const seller = await sellerModel.findOne({
      userId: req.userId
    });

    const product = await productModel.findOne({
      _id: req.params.id,
      sellerId: seller._id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    await product.deleteOne();

    res.json({
      success: true,
      message: "Product deleted"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

export default router;