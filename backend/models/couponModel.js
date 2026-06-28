// models/couponModel.js
import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
  code: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true 
  },
  discount: { 
    type: Number, 
    required: true 
  },
  discountType: { 
    type: String, 
    enum: ['percentage', 'amount'], 
    default: 'percentage' 
  },
  oncePerUser: { 
    type: Boolean, 
    default: false 
  },
  usersUsed: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "user" 
  }],
  expirationDate: { 
    type: Date, 
    default: null 
  },
  minimumPurchase: { 
    type: Number, 
    default: 0 
  },
  usageLimit: {
    type: Number,
    default: 0 // 0 means unlimited
  },
  usageCount: {
    type: Number,
    default: 0
  },
  
  // Public/Private flags
  isPublic: { 
    type: Boolean, 
    default: true 
  },
  isLoyalty: { 
    type: Boolean, 
    default: false 
  },
  isReferral: {
    type: Boolean,
    default: false
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "user",
    default: null
  },
  couponType: {
    type: String,
    enum: ['public', 'personal', 'loyalty', 'referral', 'birthday'],
    default: 'public'
  },
  description: {
    type: String,
    default: ''
  },
  referralSource: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Coupon = mongoose.models.coupon || mongoose.model("coupon", couponSchema);
export default Coupon;