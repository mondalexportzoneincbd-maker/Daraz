import mongoose from 'mongoose';
import DynamicProduct from '../models/dynamicProductModel.js';

const ALLOWED_CATEGORY_KEYS = {
    fashion: ['size', 'color'],
    electronics: ['specs'],
};

const validateCategoryAttributes = (category, attributes = {}) => {
    if (!category || !ALLOWED_CATEGORY_KEYS[category]) {
        return { ok: true };
    }

    const requiredKeys = ALLOWED_CATEGORY_KEYS[category];
    const missing = requiredKeys.filter((key) => attributes[key] === undefined || attributes[key] === null || attributes[key] === '');

    if (missing.length) {
        return {
            ok: false,
            message: `Missing required attributes for ${category}: ${missing.join(', ')}`,
        };
    }

    if (category === 'electronics' && typeof attributes.specs !== 'object') {
        return { ok: false, message: 'Electronics specs must be an object.' };
    }

    return { ok: true };
};

export const createDynamicProduct = async (req, res) => {
    try {
        const { name, price, category, images = [], attributes = {} } = req.body;

        if (!name || !category || price === undefined) {
            return res.status(400).json({ success: false, message: 'name, price and category are required.' });
        }

        const normalizedCategory = String(category).trim().toLowerCase();
        const validation = validateCategoryAttributes(normalizedCategory, attributes);
        if (!validation.ok) {
            return res.status(400).json({ success: false, message: validation.message });
        }

        const product = await DynamicProduct.create({
            name,
            price: Number(price),
            category: normalizedCategory,
            images: Array.isArray(images) ? images : [],
            attributes,
        });

        return res.status(201).json({ success: true, product });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getAllDynamicProducts = async (_req, res) => {
    try {
        const products = await DynamicProduct.find().sort({ createdAt: -1 });
        return res.json({ success: true, products });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getDynamicProductById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: 'Invalid product id.' });
        }

        const product = await DynamicProduct.findById(id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }

        return res.json({ success: true, product });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};