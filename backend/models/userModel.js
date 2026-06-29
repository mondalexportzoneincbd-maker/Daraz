import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    cartData: { type: Object, default: {} },
    verifyOtp: { type: String, default: '' },
    verifyOtpExpireAt: { type: Number, default: 0 },
    sellerEmailVerification: {
      email: { type: String, default: '' },
      codeHash: { type: String, default: '' },
      expiresAt: { type: Number, default: 0 },
      attempts: { type: Number, default: 0 },
      lastSentAt: { type: Number, default: 0 },
      verified: { type: Boolean, default: false },
      verifiedEmail: { type: String, default: '' },
      verifiedAt: { type: Date, default: null },
    },
    isAccountVerified: { type: Boolean, default: false },
    resetOtp: { type: String, default: '' },
    resetOtpExpireAt: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    nid: { type: String, required: false },
    phone: { type: String, required: false, unique: true, sparse: true },
    customerId: {
      type: String,
      immutable: true,
      match: [/^\d{7}$/, 'Customer ID must be a 7-digit number'],
    },
    dateOfBirth: { type: Date },
    address: { type: String, required: false },
    deliveredOrdersCount: { type: Number, default: 0 },
    customerBadge: { type: String, enum: ['standard', 'regular'], default: 'standard' },
    customerMembershipBadge: { type: String, enum: ['gold', 'platinum', 'diamond', 'vip', ''], default: '' },
    verifiedBuyerBadge: { type: Boolean, default: false },
    verificationRequested: { type: Boolean, default: false },
    deliveredProductCount: { type: Number, default: 0 },
    badgeRequestSource: {
      type: String,
      enum: ['manual', 'automatic_delivery_milestone', null],
      default: null,
    },
    badgeRequestedAt: { type: Date, default: null },
    hasVerifiedBadge: { type: Boolean, default: false },
    role: { type: String, enum: ['user', 'seller', 'admin'], default: 'user' },
    adminLevel: { type: String, enum: ['super_admin', 'sub_admin', null], default: null },
    isBanned: { type: Boolean, default: false },
    banType: { type: String, enum: ['temporary', 'permanent', null], default: null },
    banReason: { type: String, default: '' },
    banSource: { type: String, default: '' },
    banExpiresAt: { type: Date, default: null },
    bannedAt: { type: Date, default: null },
    bannedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
    profileImage: { type: String, default: '' },
    marketingConsent: { type: Boolean, default: false },
    privacyAccepted: { type: Boolean, default: false },
    authProvider: { type: String, enum: ['local', 'google', 'facebook'], default: 'local' },
    googleId: { type: String, default: undefined, unique: true, sparse: true },
    facebookId: { type: String, default: undefined, unique: true, sparse: true },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorOtp: { type: String, default: '' },
    twoFactorOtpExpireAt: { type: Number, default: 0 },
    loginHistory: [{
      ip: String,
      device: String,
      loginAt: { type: Date, default: Date.now }
    }],
    loginAttempts: { type: Number, default: 0 },
    isLocked: { type: Boolean, default: false },
    tokenVersion: { type: Number, default: 0 },
    sessions: [
      {
        token: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
        lastUsedAt: { type: Date, default: Date.now },
      },
    ],
    referralCode: { type: String, unique: true },
    referralCount: { type: Number, default: 0 },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
    affiliateSlug: { type: String, unique: true, sparse: true },
    affiliateStats: {
      clicks: { type: Number, default: 0 },
      conversions: { type: Number, default: 0 },
      totalCommission: { type: Number, default: 0 },
      availableCommission: { type: Number, default: 0 },
      paidCommission: { type: Number, default: 0 },
    },
    referralCoupons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'coupon' }],
    loyaltyPoints: { type: Number, default: 0 },
    membershipTier: { type: String, enum: ['Silver', 'Gold', 'Platinum'], default: 'Silver' },
    cashbackWallet: {
      available: { type: Number, default: 0 },
      pending: { type: Number, default: 0 },
      withdrawn: { type: Number, default: 0 },
      totalEarned: { type: Number, default: 0 },
    },
    cashbackHistory: [
      {
        type: { type: String, enum: ['points_conversion', 'withdrawal_requested', 'withdrawal_approved', 'withdrawal_rejected'], required: true },
        amount: { type: Number, required: true },
        note: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    cashbackWithdrawal2FA: {
      otp: { type: String, default: '' },
      expiresAt: { type: Number, default: 0 },
      pendingAmount: { type: Number, default: 0 },
      pendingMethod: { type: String, default: 'bank' },
      pendingAccount: { type: String, default: '' },
      lastSentAt: { type: Number, default: 0 },
    },
    deleteAccountVerification: {
      otp: { type: String, default: '' },
      expiresAt: { type: Number, default: 0 },
      lastSentAt: { type: Number, default: 0 },
      verifiedAt: { type: Number, default: 0 },
      attempts: { type: Number, default: 0 },
    },
    cashbackWithdrawals: [
      {
        amount: { type: Number, required: true },
        method: { type: String, enum: ['bank', 'bkash', 'nagad'], default: 'bank' },
        accountDetails: { type: String, default: '' },
        status: { type: String, enum: ['requested', 'approved', 'rejected'], default: 'requested' },
        requestedAt: { type: Date, default: Date.now },
        processedAt: { type: Date, default: null },
        adminNote: { type: String, default: '' },
        processedBy: { type: String, default: '' },
      },
    ],
    storeWallet: {
      balance: { type: Number, default: 0 },
      totalBalance: { type: Number, default: 0 },
      promoBalance: { type: Number, default: 0 },
      refundBalance: { type: Number, default: 0 },
      totalCredited: { type: Number, default: 0 },
      totalDebited: { type: Number, default: 0 },
    },
    hasClaimedPromo: { type: Boolean, default: false },
    storeWalletTransactions: [
      {
        type: {
          type: String,
          enum: ['promo_credit', 'refund_credit', 'admin_credit', 'wallet_debit', 'wallet_reversal', 'CREDIT', 'DEBIT'],
          required: true,
        },
        category: {
          type: String,
          enum: ['PROMO', 'REFUND', 'ADMIN', 'ORDER', 'REVERSAL', 'OTHER'],
          default: 'OTHER',
        },
        amount: { type: Number, required: true },
        promoPortion: { type: Number, default: 0 },
        refundPortion: { type: Number, default: 0 },
        balanceAfter: { type: Number, default: 0 },
        description: { type: String, default: '' },
        note: { type: String, default: '' },
        orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'order', default: null },
        createdAt: { type: Date, default: Date.now },
      }
    ],
    hasFreeShipping: { type: Boolean, default: false },
    hasEarlyAccess: { type: Boolean, default: false },
    notificationPreferences: {
      inApp: { type: Boolean, default: true },
      orderUpdates: { type: Boolean, default: true },
      promotions: { type: Boolean, default: true },
      security: { type: Boolean, default: true },
      system: { type: Boolean, default: true },
    },
    ratedProducts: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "product",
        },
        rating: { type: Number },
      },
    ],
  },
  { minimize: false }
);

// Ensure unique and immutable customerId generation on new users
userSchema.pre('validate', async function (next) {
  try {
    if (!String(this.googleId || '').trim()) {
      this.googleId = undefined;
    }

    if (!String(this.facebookId || '').trim()) {
      this.facebookId = undefined;
    }

    if (this.isNew && !this.customerId) {
      for (let i = 0; i < 5; i++) {
        const candidate = String(Math.floor(Math.random() * 9000000) + 1000000);
        const exists = await this.constructor.exists({ customerId: candidate });
        if (!exists) {
          this.customerId = candidate;
          break;
        }
      }
      if (!this.customerId) {
        return next(new Error('Failed to generate unique customer ID'));
      }
    }

    if (this.verifiedBuyerBadge && !this.hasVerifiedBadge) {
      this.hasVerifiedBadge = true;
    }
    if (this.hasVerifiedBadge && !this.verifiedBuyerBadge) {
      this.verifiedBuyerBadge = true;
    }
    next();
  } catch (err) {
    next(err);
  }
});

// DB index for customerId (unique, sparse to allow legacy nulls)
userSchema.index({ customerId: 1 }, { unique: true, sparse: true });

// Password hashing before save
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Password comparison method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const userModel = mongoose.models.user || mongoose.model("user", userSchema);
export default userModel;