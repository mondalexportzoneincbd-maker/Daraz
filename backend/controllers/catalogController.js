import mongoose from 'mongoose';
import Category from '../models/categoryModel.js';
import Subcategory from '../models/subcategoryModel.js';
import Attribute from '../models/attributeModel.js';
import productModel from '../models/productModel.js';
import slugify from '../utils/slugify.js';

const ok = (res, data, status = 200) => res.status(status).json({ success: true, ...data });
const fail = (res, status, message) => res.status(status).json({ success: false, message });
const isId = (id) => mongoose.Types.ObjectId.isValid(id);

const attributeKeys = (attrs = []) => new Set(attrs.map((item) => item.key));

export const validateProductAttributes = async (subcategoryId, values = {}) => {
    const attrs = await Attribute.find({ subcategory: subcategoryId, isActive: true }).lean();
    const keys = attributeKeys(attrs);
    const errors = [];
    attrs.forEach((attr) => {
        const value = values[attr.key];
        if (attr.isRequired && (value === undefined || value === null || value === '')) errors.push(`${attr.name} is required`);
        if (value !== undefined && !keys.has(attr.key)) errors.push(`${attr.key} is not allowed`);
        if (attr.inputType === 'number' && value !== undefined && Number.isNaN(Number(value))) errors.push(`${attr.name} must be a number`);
        if (['select', 'multiselect'].includes(attr.inputType) && attr.options?.length) {
            const allowed = new Set(attr.options.map((option) => option.value));
            const submitted = Array.isArray(value) ? value : [value];
            submitted.filter(Boolean).forEach((entry) => { if (!allowed.has(String(entry))) errors.push(`${attr.name} has an invalid option`); });
        }
    });
    return { valid: errors.length === 0, errors, attributes: attrs };
};

const normalizeAttribute = (body) => ({
    name: body.name?.trim(),
    key: slugify(body.key || body.name),
    category: body.category,
    subcategory: body.subcategory,
    inputType: body.inputType || 'text',
    options: (body.options || []).map((option) => typeof option === 'string' ? { label: option, value: slugify(option) } : option),
    unit: body.unit || '',
    isRequired: Boolean(body.isRequired),
    isFilterable: body.isFilterable !== false,
    isVariant: Boolean(body.isVariant),
    sortOrder: Number(body.sortOrder || 0),
    validation: body.validation || {},
    isActive: body.isActive !== false
});

export const createSubcategory = async (req, res) => {
    try {
        const payload = { ...req.body, slug: slugify(req.body.slug || req.body.name) };
        if (!payload.name || !isId(payload.category)) return fail(res, 400, 'Valid name and category are required');
        const category = await Category.findById(payload.category);
        if (!category) return fail(res, 404, 'Category not found');
        const subcategory = await Subcategory.create(payload);
        return ok(res, { subcategory }, 201);
    } catch (error) { return fail(res, 500, error.message); }
};
export const listSubcategories = async (req, res) => {
    try {
        const query = { ...(req.query.category ? { category: req.query.category } : {}), ...(req.query.admin ? {} : { isActive: true }) };
        const subcategories = await Subcategory.find(query).populate('category', 'name slug').sort({ sortOrder: 1, name: 1 });
        return ok(res, { subcategories });
    } catch (error) { return fail(res, 500, error.message); }
};
export const updateSubcategory = async (req, res) => {
    try {
        const payload = { ...req.body, ...(req.body.name || req.body.slug ? { slug: slugify(req.body.slug || req.body.name) } : {}) };
        const subcategory = await Subcategory.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
        if (!subcategory) return fail(res, 404, 'Subcategory not found');
        return ok(res, { subcategory });
    } catch (error) { return fail(res, 500, error.message); }
};
export const deleteSubcategory = async (req, res) => {
    try {
        const inUse = await productModel.exists({ subcategory: req.params.id });
        if (inUse) return fail(res, 409, 'Subcategory has products and cannot be deleted');
        await Attribute.deleteMany({ subcategory: req.params.id });
        const subcategory = await Subcategory.findByIdAndDelete(req.params.id);
        if (!subcategory) return fail(res, 404, 'Subcategory not found');
        return ok(res, { message: 'Subcategory deleted' });
    } catch (error) { return fail(res, 500, error.message); }
};
export const createAttribute = async (req, res) => {
    try {
        const payload = normalizeAttribute(req.body);
        if (!payload.name || !isId(payload.category) || !isId(payload.subcategory)) return fail(res, 400, 'Valid name, category, and subcategory are required');
        const attribute = await Attribute.create(payload);
        return ok(res, { attribute }, 201);
    } catch (error) { return fail(res, 500, error.message); }
};
export const listAttributes = async (req, res) => {
    try {
        const query = { ...(req.query.category ? { category: req.query.category } : {}), ...(req.query.subcategory ? { subcategory: req.query.subcategory } : {}), ...(req.query.admin ? {} : { isActive: true }) };
        const attributes = await Attribute.find(query).populate('category', 'name slug').populate('subcategory', 'name slug').sort({ sortOrder: 1, name: 1 });
        return ok(res, { attributes });
    } catch (error) { return fail(res, 500, error.message); }
};
export const updateAttribute = async (req, res) => {
    try {
        const attribute = await Attribute.findByIdAndUpdate(req.params.id, normalizeAttribute(req.body), { new: true, runValidators: true });
        if (!attribute) return fail(res, 404, 'Attribute not found');
        return ok(res, { attribute });
    } catch (error) { return fail(res, 500, error.message); }
};
export const deleteAttribute = async (req, res) => {
    try {
        const attribute = await Attribute.findByIdAndDelete(req.params.id);
        if (!attribute) return fail(res, 404, 'Attribute not found');
        return ok(res, { message: 'Attribute deleted' });
    } catch (error) { return fail(res, 500, error.message); }
};
export const getDynamicFilters = async (req, res) => {
    try {
        const match = { approvalStatus: 'approved', isActive: true, ...(req.query.category ? { categoryRef: new mongoose.Types.ObjectId(req.query.category) } : {}), ...(req.query.subcategory ? { subcategory: new mongoose.Types.ObjectId(req.query.subcategory) } : {}) };
        const attributes = await Attribute.find({ ...(req.query.subcategory ? { subcategory: req.query.subcategory } : {}), isActive: true, isFilterable: true }).sort({ sortOrder: 1 }).lean();
        const products = await productModel.aggregate([{ $match: match }, { $project: { attributes: { $objectToArray: '$attributes' } } }, { $unwind: '$attributes' }, { $group: { _id: '$attributes.k', values: { $addToSet: '$attributes.v' } } }]);
        const valueMap = new Map(products.map((item) => [item._id, item.values.filter((value) => value !== null && value !== '')]));
        return ok(res, { filters: attributes.map((attr) => ({ ...attr, values: valueMap.get(attr.key) || [] })) });
    } catch (error) { return fail(res, 500, error.message); }
};