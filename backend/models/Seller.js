import mongoose from "mongoose";
import productModel from '../models/productModel.js';

const sellerSchema = new mongoose.Schema(
  {
    sellerId: {
      type: String,
      immutable: true,
      match: [/^\d{7}$/, 'Seller ID must be a 7-digit number'],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      unique: true
    },
    businessName: {
      type: String,
      required: true
    },
    businessType: {
      type: String,
      enum: ["sole_proprietorship", "partnership", "llc", "corporation"],
      required: true
    },
    ownerName: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    taxId: {
      type: String,
      default: ""
    },
    productCategory: {
      type: String,
      required: true
    },
    monthlySales: {
      type: String,
      default: ""
    },
    website: {
      type: String,
      default: ""
    },
    documents: {
      businessLicense: { type: String, default: "" },
      taxIdDocument: { type: String, default: "" },
      idProof: { type: String, default: "" },
      bankStatement: { type: String, default: "" }
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "inactive", "removed"],
      default: "pending"
    },
    blueVerifiedBadge: {
      type: Boolean,
      default: false
    },
    rejectionReason: {
      type: String,
      default: ""
    },
    reviewedBy: {
      type: String,
      default: ""
    },
    reviewedAt: {
      type: Date
    },
    storeSettings: {
      storeName: { type: String, default: "" },
      storeLogo: { type: String, default: "" },
      storeBanner: { type: String, default: "" },
      storeDescription: { type: String, default: "" },
      returnPolicy: { type: String, default: "" },
      shippingPolicy: { type: String, default: "" }
    },
    paymentInfo: {
      bankName: { type: String, default: "" },
      accountNumber: { type: String, default: "" },
      accountHolder: { type: String, default: "" },
      routingNumber: { type: String, default: "" }
    },
    totalSales: {
      type: Number,
      default: 0
    },
    totalWithdrawn: {
      type: Number,
      default: 0
    },
    withdrawal2FA: {
      codeHash: { type: String, default: '' },
      tokenHash: { type: String, default: '' },
      expiresAt: { type: Date, default: null },
      attempts: { type: Number, default: 0 },
      lastSentAt: { type: Date, default: null },
      pendingWithdrawal: {
        method: { type: String, default: '' },
        accountDetails: { type: String, default: '' },
        grossAmount: { type: Number, default: 0 },
        commissionAmount: { type: Number, default: 0 },
        netAmount: { type: Number, default: 0 },
        requestedAt: { type: Date, default: null }
      }
    },
    withdrawalHistory: [
      {
        method: {
          type: String,
          enum: ["bkash", "nagad", "roket", "bank"],
          required: true
        },
        accountDetails: {
          type: String,
          default: ""
        },
        grossAmount: {
          type: Number,
          required: true
        },
        commissionAmount: {
          type: Number,
          required: true
        },
        netAmount: {
          type: Number,
          required: true
        },
        status: {
          type: String,
          default: "requested"
        },
        requestedAt: {
          type: Date,
          default: Date.now
        },
        processedAt: {
          type: Date
        },
        processedBy: {
          type: String,
          default: ''
        },
        adminNote: {
          type: String,
          default: ''
        }
      }
    ],
    totalProducts: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0
    },
    totalReviews: {
      type: Number,
      default: 0
    },
    sellerRatings: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'user',
          required: true
        },
        rating: {
          type: Number,
          min: 1,
          max: 5,
          required: true
        },
        comment: {
          type: String,
          default: ''
        },
        createdAt: {
          type: Date,
          default: Date.now
        },
        updatedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    joinedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

sellerSchema.index({ userId: 1 });
sellerSchema.index({ status: 1 });
sellerSchema.index({ businessName: 1 });
sellerSchema.index({ email: 1 });
sellerSchema.index({ sellerId: 1 }, { unique: true, sparse: true });

sellerSchema.pre('validate', async function (next) {
  try {
    if (this.isNew && !this.sellerId) {
      for (let i = 0; i < 5; i++) {
        const candidate = String(Math.floor(Math.random() * 9000000) + 1000000);
        const exists = await this.constructor.exists({ sellerId: candidate });
        if (!exists) {
          this.sellerId = candidate;
          break;
        }
      }
      if (!this.sellerId) {
        return next(new Error('Failed to generate unique seller ID'));
      }
    }
    next();
  } catch (error) {
    next(error);
  }
});

const Seller = mongoose.models.seller || mongoose.model("seller", sellerSchema);
export default Seller;