import mongoose from 'mongoose';

const PRODUCT_ID_PREFIX = 'OG-';
const PRODUCT_ID_RANDOM_MIN = 10000000;
const PRODUCT_ID_RANDOM_MAX = 99999999;

const generateProductId = () => (
  `${PRODUCT_ID_PREFIX}${Math.floor(
    PRODUCT_ID_RANDOM_MIN + Math.random() * (PRODUCT_ID_RANDOM_MAX - PRODUCT_ID_RANDOM_MIN + 1)
  )}`
);

const assignUniqueProductId = async (product) => {
  if (!product.isNew && product.sku) return;

  const maxAttempts = 10;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const candidate = generateProductId();
    const existingProduct = await product.constructor.exists({ sku: candidate });
    if (!existingProduct) {
      product.sku = candidate;
      return;
    }
  }

  throw new Error('Unable to generate a unique product id');
};


const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  categoryRef: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    index: true
  },
  subcategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subcategory',
    index: true
  },
  subCategory: String,
  itemType: {
    type: String,
    enum: ['shirt', 't-shirt', 'pant', 'kids', 'other'],
    default: 'other'
  },
  sizes: {
    type: [String],
    default: []
  },
  colors: {
    type: [String],
    default: []
  },
  images: [String],
  image: [String],
  attributes: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {}
  },
  discountType: {
    type: String,
    enum: ['none', 'price', 'percentage'],
    default: 'none'
  },
  discountPrice: {
    type: Number,
    default: null,
    min: 0
  },
  discountPercentage: {
    type: Number,
    default: null
  },
  finalPrice: {
    type: Number,
    default: null
  },
  stock: {
    type: Number,
    default: 0
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Seller',
    required: true
  },
  brand: String,
  sku: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  tags: [String],
  variants: [{
    name: String,
    options: [String]
  }],
  specifications: [{
    key: String,
    value: String
  }],
  reviews: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: Number,
    comment: String,
    date: { type: Date, default: Date.now }
  }],
  averageRating: {
    type: Number,
    default: 0
  },
  soldCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved'
  },
  approvalNote: {
    type: String,
    default: ''
  },
  approvedAt: {
    type: Date,
    default: null
  },
  isFlashSale: {
    type: Boolean,
    default: false,
    index: true
  },
  flashStart: {
    type: Date,
    default: null,
    index: true
  },
  flashEnd: {
    type: Date,
    default: null,
    index: true
  },
  flashStock: {
    type: Number,
    default: 0,
    min: 0
  },
  soldFlash: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

productSchema.index({ isFlashSale: 1, flashStart: 1, flashEnd: 1, approvalStatus: 1, isActive: 1 });
productSchema.index({ sellerId: 1, isFlashSale: 1 });
productSchema.index({ categoryRef: 1, subcategory: 1, approvalStatus: 1, isActive: 1 });
productSchema.index({ subcategory: 1, 'attributes.brand': 1 });
productSchema.index({ attributes: 1 });
productSchema.pre('validate', async function setProductId(next) {
  try {
    await assignUniqueProductId(this);
    next();
  } catch (error) {
    next(error);
  }
});

const Product = mongoose.models.product || mongoose.model('product', productSchema);
export default Product;