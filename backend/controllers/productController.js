import productModel from "../models/productModel.js";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import Category from "../models/categoryModel.js";
import orderModel from "../models/orderModel.js";
import mongoose from "mongoose";
import SponsoredAdCampaign from "../models/sponsoredAdCampaignModel.js";
import SponsoredAdSettings from "../models/sponsoredAdSettingsModel.js";
import { uploadOptimizedImage } from "../utils/cloudinaryImage.js";
import sellerModel from "../models/Seller.js";
import Subcategory from '../models/subcategoryModel.js';
import { validateProductAttributes } from './catalogController.js';

const LOW_STOCK_THRESHOLD = parseInt(process.env.LOW_STOCK_THRESHOLD || '5');


const SHIRT_SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];
const PANT_WAIST_SIZE_OPTIONS = ['26', '28', '32', '34', '36', '38', '40', '42', '44', '46', '48', '50'];

const normalizeProductType = ({ itemType, name, category, subCategory }) => {
    const explicitType = String(itemType || '').trim().toLowerCase();
    if (['shirt', 't-shirt', 'pant', 'kids'].includes(explicitType)) return explicitType;

    const searchableText = [name, category, subCategory].filter(Boolean).join(' ').toLowerCase();
    if (/\b(kid|kids|children|child|baby|toddler)\b/.test(searchableText)) return 'kids';
    if (/\b(pant|pants|trouser|jeans)\b/.test(searchableText)) return 'pant';
    if (/\b(t\s?-?shirt|tee|shirt)\b/.test(searchableText)) return searchableText.includes('t-shirt') || searchableText.includes('tee') ? 't-shirt' : 'shirt';
    return 'other';
};

const getDefaultSizesForProductType = (productType) => {
    if (productType === 'shirt' || productType === 't-shirt') return SHIRT_SIZE_OPTIONS;
    if (productType === 'pant') return PANT_WAIST_SIZE_OPTIONS;
    if (productType === 'kids') return [];
    return [];
};

const parseJsonArrayField = (value, fieldName) => {
    if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
    if (value === undefined || value === null || value === '') return [];
    try {
        const parsed = JSON.parse(value);
        if (!Array.isArray(parsed)) throw new Error(`${fieldName} must be an array`);
        return parsed.map((item) => String(item).trim()).filter(Boolean);
    } catch (error) {
        throw new Error(`Invalid ${fieldName} format`);
    }
};

const toPositiveNumber = (value) => {
    const numberValue = Number(value);
    return Number.isFinite(numberValue) ? numberValue : NaN;
};

const isAdminRequest = (req) => req.user?.role === 'admin';

const findApprovedSellerForRequest = async (req) => {
    if (!req.userId) return null;
    return sellerModel.findOne({ userId: req.userId, status: 'approved' }).select('_id userId status');
};

const addFlashSale = async (req, res) => {
    try {
        const { productId } = req.params;
        const { discountPrice, flashStart, flashEnd, flashStock } = req.body;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ success: false, message: "Invalid product id" });
        }

        const parsedDiscountPrice = toPositiveNumber(discountPrice);
        const parsedFlashStock = Math.trunc(toPositiveNumber(flashStock));
        const parsedFlashStart = new Date(flashStart);
        const parsedFlashEnd = new Date(flashEnd);

        if (parsedDiscountPrice <= 0 || Number.isNaN(parsedDiscountPrice)) {
            return res.status(400).json({ success: false, message: "Discount price must be a positive number" });
        }
        if (!Number.isInteger(parsedFlashStock) || parsedFlashStock <= 0) {
            return res.status(400).json({ success: false, message: "Flash stock must be a positive whole number" });
        }
        if (Number.isNaN(parsedFlashStart.getTime()) || Number.isNaN(parsedFlashEnd.getTime())) {
            return res.status(400).json({ success: false, message: "Valid flash sale start and end times are required" });
        }
        if (parsedFlashEnd <= parsedFlashStart) {
            return res.status(400).json({ success: false, message: "Flash sale end time must be after start time" });
        }

        const product = await productModel.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        if (!isAdminRequest(req)) {
            const seller = await findApprovedSellerForRequest(req);
            if (!seller || String(product.sellerId) !== String(seller._id)) {
                return res.status(403).json({ success: false, message: "Only the owning approved seller or an admin can manage this flash sale" });
            }
        }

        if (parsedDiscountPrice >= Number(product.price || 0)) {
            return res.status(400).json({ success: false, message: "Discount price must be less than the original price" });
        }
        if (parsedFlashStock > Number(product.stock || 0) + Number(product.soldFlash || 0)) {
            return res.status(400).json({ success: false, message: "Flash stock cannot exceed available product stock" });
        }

        product.isFlashSale = true;
        product.discountPrice = parsedDiscountPrice;
        product.flashStart = parsedFlashStart;
        product.flashEnd = parsedFlashEnd;
        product.flashStock = parsedFlashStock;
        product.soldFlash = Math.min(Number(product.soldFlash || 0), parsedFlashStock);

        await product.save();

        return res.json({ success: true, message: "Flash sale configured", product });
    } catch (error) {
        console.error("Error configuring flash sale:", error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getFlashSales = async (req, res) => {
    try {
        const now = new Date();
        const products = await productModel.find({
            isActive: true,
            approvalStatus: 'approved',
            $or: [
                {
                    isFlashSale: true,
                    flashStart: { $lte: now },
                    flashEnd: { $gte: now },
                    $expr: { $lt: ['$soldFlash', '$flashStock'] }
                },
                {
                    discountType: 'price',
                    discountPrice: { $gt: 0 }
                },
                {
                    discountType: 'percentage',
                    discountPercentage: { $gt: 0 }
                }
            ]
        })
            .sort({ isFlashSale: -1, flashEnd: 1, createdAt: -1 })
            .lean();

        return res.json({ success: true, products });
    } catch (error) {
        console.error("Error fetching flash sales:", error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

const expireFlashSales = async () => {
    const now = new Date();
    return productModel.updateMany(
        { isFlashSale: true, flashEnd: { $lt: now } },
        { $set: { isFlashSale: false } }
    );
};


const addProduct = async (req, res) => {
    try {
        const { name, description, price, category, categoryRef, subcategory, subCategory, sizes, colors, bestseller, brand, stock, isLimitedEdition, limitedQuantity, saleEndTime, itemType, sellerId } = req.body;


        let parsedSizes;


        let parsedColors;
        try {
            parsedSizes = parseJsonArrayField(sizes, 'sizes');
            parsedColors = parseJsonArrayField(colors, 'colors');
        } catch (error) {
            return res.status(400).json({ success: false, message: error.message });
        }

        const normalizedItemType = normalizeProductType({ itemType, name, category, subCategory });
        const defaultSizes = getDefaultSizesForProductType(normalizedItemType);
        if (normalizedItemType === 'kids') {
            parsedSizes = [];
        } else if (defaultSizes.length) {
            parsedSizes = parsedSizes.filter((size) => defaultSizes.includes(size));
            if (!parsedSizes.length) {
                return res.status(400).json({ success: false, message: "Select at least one valid size for this product type" });
            }
        }

        // Validate stock␊
        const stockNumber = Number(stock);
        if (isNaN(stockNumber) || stockNumber <= 0) {
            return res.status(400).json({ success: false, message: "Stock must be a positive number" });
        }

        const activeCategories = await Category.find({ isActive: true });
        const matchedCategory = activeCategories.find(
            (item) => item.name.toLowerCase() === String(category || '').toLowerCase()
        );

        if (!matchedCategory) {
            return res.status(400).json({ success: false, message: "Invalid category" });
        }

        let matchedSubcategory = null;
        if (subcategory) {
            matchedSubcategory = await Subcategory.findOne({ _id: subcategory, category: categoryRef || matchedCategory._id, isActive: true });
            if (!matchedSubcategory) return res.status(400).json({ success: false, message: 'Invalid subcategory for selected category' });
            const parsedAttributes = typeof req.body.attributes === 'string' ? JSON.parse(req.body.attributes || '{}') : (req.body.attributes || {});
            const attributeValidation = await validateProductAttributes(matchedSubcategory._id, parsedAttributes);
            if (!attributeValidation.valid) return res.status(400).json({ success: false, message: 'Invalid product attributes', errors: attributeValidation.errors });
            req.body.attributes = parsedAttributes;
        } else if (subCategory) {
            const hasSubCategory = matchedCategory.subcategories.some((sub) => sub.name.toLowerCase() === String(subCategory).toLowerCase());
            if (!hasSubCategory) return res.status(400).json({ success: false, message: "Invalid sub category for selected category" });
        }

        let productSellerId = sellerId;
        if (!productSellerId && req.userId) {
            const adminSeller = await sellerModel.findOne({ userId: req.userId, status: 'approved' }).select('_id');
            productSellerId = adminSeller?._id;
        }
        if (!productSellerId) {
            const fallbackSeller = await sellerModel.findOne({ status: 'approved' }).select('_id');
            productSellerId = fallbackSeller?._id;
        }
        if (!productSellerId) {
            return res.status(400).json({ success: false, message: 'An approved seller is required before adding products' });
        }

        // Get images safely␊
        const image1 = req?.files?.image1?.[0] ?? null;
        const image2 = req?.files?.image2?.[0] ?? null;
        const image3 = req?.files?.image3?.[0] ?? null;
        const image4 = req?.files?.image4?.[0] ?? null

        // Handle images sent as an array (new approach from frontend)␊
        let imagesArray = [];
        if (req.files && req.files.images && Array.isArray(req.files.images)) {
            imagesArray = req.files.images;
        }

        // Debug logging␊
        console.log("Request body:", req.body);
        console.log("Received files:", req.files);
        console.log("Image1:", image1);
        console.log("Image2:", image2);
        console.log("Image3:", image3);
        console.log("Image4:", image4);
        console.log("Images array:", imagesArray);
        // Combine both approaches - prioritize images array if available␊
        const images = imagesArray.length > 0
            ? imagesArray
            : [image1, image2, image3, image4].filter(item => item && item.path);

        // Require at least one image␊
        if (!images.length) {
            // More detailed error message␊
            const fileKeys = Object.keys(req.files || {});
            console.log("No valid images found. Available file keys:", fileKeys);
            return res.status(400).json({
                success: false,
                message: "At least one image is required",
                debug: {
                    fileKeys,
                    images: [image1, image2, image3, image4]
                }
            });
        }

        // Upload to Cloudinary␊
        console.log("Uploading images:", images);
        const imagesUrl = await Promise.all(
            images.map(async (item) => {
                console.log("Uploading item:", item);
                try {
                    const result = await uploadOptimizedImage(item.path, 'products');
                    console.log("Upload result:", result);
                    return result.secureUrl;
                } catch (uploadError) {
                    console.error("Error uploading to Cloudinary:", uploadError);
                    throw uploadError;
                }
            })
        );

        const productData = {
            name,
            description,
            category,
            categoryRef: categoryRef || matchedCategory._id,
            subcategory: matchedSubcategory?._id,
            attributes: req.body.attributes || {},
            brand,
            price: Number(price),
            subCategory,
            itemType: normalizedItemType,
            bestseller: bestseller === "true",
            sizes: parsedSizes,
            colors: parsedColors,
            stock: stockNumber,
            sellerId: productSellerId,
            isLimitedEdition: isLimitedEdition === "true",
            limitedQuantity: Number(limitedQuantity) || 0,
            saleEndTime: saleEndTime ? new Date(saleEndTime) : null,
            images: imagesUrl,
            image: imagesUrl,
            date: Date.now(),
        };

        console.log(productData);

        const product = new productModel(productData);
        console.log("Saving product:", productData);
        await product.save();
        console.log("Product saved successfully");

        res.json({ success: true, message: "Product Added", product });
    } catch (error) {
        console.log("Error in addProduct:", error);
        console.error("Full error:", error);
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};



const listProducts = async (req, res) => {

    try {
        const products = await productModel.find({ approvalStatus: 'approved' }).lean();

        await SponsoredAdSettings.findOne({ key: 'default' }).lean();
        const now = new Date();

        const campaigns = await SponsoredAdCampaign.find({
            status: 'active',
            startDate: { $lte: now },
            endDate: { $gte: now }
        }).lean();

        const campaignByProduct = new Map();
        campaigns.forEach((campaign) => {
            const productId = String(campaign.productId);
            if (!campaignByProduct.has(productId)) {
                campaignByProduct.set(productId, campaign);
            }
        });

        const productsWithAds = products.map((product) => {
            const campaign = campaignByProduct.get(String(product._id));
            if (!campaign) return product;

            return {
                ...product,
                sponsoredAd: {
                    isSponsored: true,
                    campaignId: campaign._id,
                    planType: campaign.planType,
                    isFeatured: false
                }
            };
        });

        productsWithAds.sort((a, b) => {
            const aFeatured = Boolean(a.sponsoredAd?.isFeatured);
            const bFeatured = Boolean(b.sponsoredAd?.isFeatured);
            if (aFeatured !== bFeatured) return aFeatured ? -1 : 1;

            const aSponsored = Boolean(a.sponsoredAd?.isSponsored);
            const bSponsored = Boolean(b.sponsoredAd?.isSponsored);
            if (aSponsored !== bSponsored) return aSponsored ? -1 : 1;

            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        });

        res.json({ success: true, products: productsWithAds })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }

}



const removeProduct = async (req, res) => {

    try {
        await productModel.findByIdAndDelete(req.body.id)
        res.json({ success: true, message: "Product Removed" })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }

}



const singleProduct = async (req, res) => {

    try {
        const { productId } = req.body
        const product = await productModel.findById(productId)
        res.json({ success: true, product })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message });
    }

}

const getProductById = async (req, res) => {
    try {
        const product = await productModel.findById(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });

        let userRating = 0;
        const token = req.headers.token;

        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                const userId = decoded.id;
                const user = await userModel.findById(userId);
                if (!user || decoded.tokenVersion !== user.tokenVersion) {
                    throw new Error('Token invalidated');
                }

                // Debugging logs - remove or comment out in production␊
                console.log("Token:", token);
                console.log("Decoded userId:", userId);

                if (user) {
                    const rated = user.ratedProducts.find(r => r.productId.toString() === req.params.id);
                    if (rated) userRating = rated.rating;
                    console.log(`User ${user.email} rating for product:`, userRating);
                }
            } catch (err) {
                console.log("Invalid token or error decoding:", err.message);
                // Token invalid - ignore userRating␊
            }
        }

        res.json({ success: true, product, userRating });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Error fetching product" });
    }
};


const listPendingProducts = async (req, res) => {
    try {
        const status = String(req.query.status || 'pending').toLowerCase();
        const allowed = ['pending', 'approved', 'rejected', 'all'];
        if (!allowed.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status filter' });
        }

        const query = status === 'all' ? {} : { approvalStatus: status };
        const products = await productModel.find(query).sort({ createdAt: -1 });

        res.json({ success: true, products });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const reviewProductApproval = async (req, res) => {
    try {
        const { id } = req.params;
        const { approvalStatus, approvalNote = '' } = req.body;

        if (!['approved', 'rejected'].includes(String(approvalStatus || '').toLowerCase())) {
            return res.status(400).json({ success: false, message: 'Invalid approval status' });
        }

        const normalizedStatus = String(approvalStatus).toLowerCase();
        const product = await productModel.findById(id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        product.approvalStatus = normalizedStatus;
        product.approvalNote = String(approvalNote || '').trim();
        product.approvedAt = normalizedStatus === 'approved' ? new Date() : null;

        await product.save();

        res.json({
            success: true,
            message: `Product ${normalizedStatus} successfully`,
            product
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getLowStockProducts = async (req, res) => {
    try {
        const products = await productModel.find({ stock: { $lte: LOW_STOCK_THRESHOLD } });
        res.json({ success: true, products });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const setLimitedEdition = async (req, res) => {
    try {
        const { id } = req.params;
        const { saleEndTime, limitedQuantity, isLimitedEdition } = req.body;

        if (!saleEndTime || limitedQuantity === undefined) {
            return res.status(400).json({ success: false, message: "Missing saleEndTime or limitedQuantity" });
        }

        const endTime = new Date(saleEndTime);
        if (isNaN(endTime.getTime()) || endTime < new Date()) {
            return res.status(400).json({ success: false, message: "saleEndTime must be a future date" });
        }

        const quantity = Number(limitedQuantity);
        if (isNaN(quantity) || quantity < 0) {
            return res.status(400).json({ success: false, message: "Invalid limitedQuantity" });
        }

        const product = await productModel.findById(id);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        product.saleEndTime = endTime;
        product.limitedQuantity = quantity;
        product.stock = quantity;
        product.isLimitedEdition = isLimitedEdition !== undefined ? isLimitedEdition : true;
        await product.save();

        res.json({ success: true, message: "Limited edition updated" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getLimitedEdition = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await productModel.findById(id).select('saleEndTime stock isLimitedEdition limitedQuantity');
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        const now = new Date();
        let expired = false;
        let remainingStock = product.stock;

        // For limited edition products, calculate remaining stock without modifying the database␊
        if (product.isLimitedEdition) {
            if (!product.saleEndTime || product.saleEndTime < now || product.stock <= 0) {
                expired = true;
                remainingStock = 0;
            }
        }

        res.json({
            success: true,
            saleEndTime: product.saleEndTime,
            remainingStock: remainingStock,
            isLimitedEdition: product.isLimitedEdition,
            expired
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateLimitedEdition = async (req, res) => {
    try {
        const { id } = req.params;
        const { isLimitedEdition, limitedQuantity, saleEndTime } = req.body;

        const update = {
            isLimitedEdition,
            limitedQuantity,
            saleEndTime: saleEndTime ? new Date(saleEndTime) : null,
        };

        const product = await productModel.findByIdAndUpdate(id, update, { new: true });
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        res.json({ success: true, product });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getRecommendations = async (req, res) => {
    try {
        const { type = 'for-you', productId, limit: limitParam } = req.query;
        const limit = Math.min(Math.max(parseInt(limitParam, 10) || 8, 1), 20);

        if (type === 'also-bought') {
            if (!productId) {
                return res.status(400).json({ success: false, message: 'productId is required for also-bought recommendations' });
            }

            if (!mongoose.isValidObjectId(productId)) {
                return res.status(400).json({ success: false, message: 'Invalid productId' });
            }

            const baseProduct = await productModel.findById(productId).select('_id category subCategory brand');
            if (!baseProduct) {
                return res.status(404).json({ success: false, message: 'Product not found' });
            }

            const ordersWithTarget = await orderModel.find({ 'items.productId': String(productId) }).select('items');
            const coPurchaseScores = new Map();

            for (const order of ordersWithTarget) {
                const uniqueProductIds = [...new Set((order.items || []).map((item) => String(item.productId)).filter(Boolean))];
                for (const candidateId of uniqueProductIds) {
                    if (candidateId === String(productId)) continue;
                    coPurchaseScores.set(candidateId, (coPurchaseScores.get(candidateId) || 0) + 1);
                }
            }

            let rankedIds = [...coPurchaseScores.entries()]
                .sort((a, b) => b[1] - a[1])
                .slice(0, limit)
                .map(([id]) => id);

            rankedIds = rankedIds.filter((id) => mongoose.isValidObjectId(id));

            if (rankedIds.length < limit) {
                const fallbackProducts = await productModel
                    .find({
                        _id: { $ne: productId },
                        $or: [
                            { category: baseProduct.category },
                            { subCategory: baseProduct.subCategory },
                            { brand: baseProduct.brand }
                        ]
                    })
                    .select('_id')
                    .limit(limit * 2);

                for (const fallback of fallbackProducts) {
                    const id = String(fallback._id);
                    if (!rankedIds.includes(id)) rankedIds.push(id);
                    if (rankedIds.length >= limit) break;
                }
            }

            const recommendations = rankedIds.length
                ? await productModel.find({ _id: { $in: rankedIds } }).lean()
                : [];

            const sortOrder = new Map(rankedIds.map((id, idx) => [id, idx]));
            recommendations.sort((a, b) => (sortOrder.get(String(a._id)) ?? 9999) - (sortOrder.get(String(b._id)) ?? 9999));

            return res.json({ success: true, type, recommendations: recommendations.slice(0, limit) });
        }

        const userId = req.userId;
        let rankedIds = [];

        if (userId) {
            const userOrders = await orderModel.find({ userId }).select('items');
            const purchasedIds = new Set();
            const preferenceScores = new Map();

            for (const order of userOrders) {
                for (const item of order.items || []) {
                    const pid = String(item.productId);
                    if (!pid) continue;
                    purchasedIds.add(pid);
                }
            }

            if (purchasedIds.size > 0) {
                const purchasedProducts = await productModel.find({ _id: { $in: [...purchasedIds] } }).select('category subCategory brand').lean();
                purchasedProducts.forEach((p) => {
                    if (p.category) preferenceScores.set(`c:${p.category}`, (preferenceScores.get(`c:${p.category}`) || 0) + 3);
                    if (p.subCategory) preferenceScores.set(`s:${p.subCategory}`, (preferenceScores.get(`s:${p.subCategory}`) || 0) + 2);
                    if (p.brand) preferenceScores.set(`b:${p.brand}`, (preferenceScores.get(`b:${p.brand}`) || 0) + 1);
                });

                const candidates = await productModel.find({ _id: { $nin: [...purchasedIds] } }).lean();
                rankedIds = candidates
                    .map((p) => ({
                        id: String(p._id),
                        score:
                            (preferenceScores.get(`c:${p.category}`) || 0) +
                            (preferenceScores.get(`s:${p.subCategory}`) || 0) +
                            (preferenceScores.get(`b:${p.brand}`) || 0) +
                            Math.min(Number(p.soldCount) || 0, 50) * 0.05 +
                            Math.min(Number(p.averageRating) || 0, 5) * 0.2
                    }))
                    .sort((a, b) => b.score - a.score)
                    .slice(0, limit)
                    .map((item) => item.id);
            }
        }

        if (rankedIds.length < limit) {
            const topSelling = await productModel.find({ soldCount: { $gt: 0 } })
                .sort({ soldCount: -1, averageRating: -1, createdAt: -1 })
                .select('_id')
                .limit(limit * 2);
            topSelling.forEach((p) => {
                const id = String(p._id);
                if (!rankedIds.includes(id)) rankedIds.push(id);
            });
        }

        if (rankedIds.length < limit) {
            const newest = await productModel.find({}).sort({ createdAt: -1 }).select('_id').limit(limit * 2);
            newest.forEach((p) => {
                const id = String(p._id);
                if (!rankedIds.includes(id)) rankedIds.push(id);
            });
        }

        const recommendations = rankedIds.length
            ? await productModel.find({ _id: { $in: rankedIds.slice(0, limit) } }).lean()
            : [];
        const sortOrder = new Map(rankedIds.map((id, idx) => [id, idx]));
        recommendations.sort((a, b) => (sortOrder.get(String(a._id)) ?? 9999) - (sortOrder.get(String(b._id)) ?? 9999));

        return res.json({ success: true, type: 'for-you', recommendations: recommendations.slice(0, limit) });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: error.message });
    }
};





export {
    listProducts,
    addProduct,
    removeProduct,
    singleProduct,
    getProductById,
    getLowStockProducts,
    listPendingProducts,
    reviewProductApproval,
    setLimitedEdition,
    getRecommendations,
    getLimitedEdition,
    updateLimitedEdition,
    addFlashSale,
    getFlashSales,
    expireFlashSales,
};