import Category from '../models/categoryModel.js';
import Subcategory from '../models/subcategoryModel.js';
import Attribute from '../models/attributeModel.js';

const DEFAULT_CATEGORIES = [
    { name: 'Fashion', icon: '👕', subcategories: ["Men's Clothing", "Women's Clothing", 'Kids Clothing', 'Shoes', 'Bags', 'Watches', 'Accessories'] },
    { name: 'Electronics', icon: '📱', subcategories: ['Cameras', 'Drones', 'Projectors', 'Security Devices', 'Smart Home Devices'] },
    { name: 'Mobile & Tablets', icon: '📱', subcategories: ['Smartphones', 'Feature Phones', 'Tablets', 'Smart Watches', 'Mobile Accessories', 'Chargers', 'Power Banks', 'Earphones'] },
    { name: 'Computers & Laptops', icon: '💻', subcategories: ['Laptops', 'Desktop PCs', 'Monitors', 'Keyboards', 'Mice', 'SSD', 'HDD', 'RAM', 'Graphics Cards', 'Printers'] },
    { name: 'Home Appliances', icon: '🏠', subcategories: ['Refrigerators', 'Air Conditioners', 'Washing Machines', 'Microwave Ovens', 'Vacuum Cleaners', 'Rice Cookers', 'Water Purifiers', 'Fans'] },
    { name: 'TV & Audio', icon: '📺', subcategories: ['Smart TVs', 'Android TVs', 'Speakers', 'Soundbars', 'Home Theater Systems', 'Headphones', 'Microphones'] },
    { name: 'Beauty & Personal Care', icon: '💄', subcategories: ['Makeup', 'Skincare', 'Hair Care', 'Perfumes', 'Grooming', 'Shaving'] },
    { name: 'Health & Wellness', icon: '💊', subcategories: ['Vitamins', 'Supplements', 'Medical Devices', 'Fitness Equipment'] },
    { name: 'Groceries', icon: '🛒', subcategories: ['Beverages', 'Snacks', 'Rice', 'Oil', 'Frozen Foods', 'Dairy Products'] },
    { name: 'Home & Living', icon: '🛋️', subcategories: ['Curtains', 'Bedsheets', 'Lighting', 'Home Decor', 'Storage & Organization'] },
    { name: 'Furniture', icon: '🪑', subcategories: ['Beds', 'Sofas', 'Dining Tables', 'Chairs', 'Wardrobes', 'Office Furniture'] },
    { name: 'Kitchen & Dining', icon: '🍽️', subcategories: ['Cookware', 'Dinner Sets', 'Kitchen Tools', 'Water Bottles', 'Food Storage'] },
    { name: 'Baby & Toys', icon: '🧸', subcategories: ['Baby Clothing', 'Diapers', 'Feeding Supplies', 'Strollers', 'Educational Toys', 'Action Figures'] },
    { name: 'Sports & Outdoors', icon: '⚽', subcategories: ['Football', 'Cricket', 'Gym Equipment', 'Cycling', 'Camping', 'Swimming'] },
    { name: 'Automotive & Motorbike', icon: '🏍️', subcategories: ['Helmets', 'Tires', 'Engine Oil', 'Car Accessories', 'Bike Accessories'] },
    { name: 'Books & Stationery', icon: '📚', subcategories: ['Academic Books', 'Novels', 'Notebooks', 'Pens', 'Office Stationery'] },
    { name: 'Watches, Bags & Jewelry', icon: '⌚', subcategories: ["Men's Watches", "Women's Watches", 'Backpacks', 'Wallets', 'Rings', 'Necklaces'] },
    { name: 'Pet Supplies', icon: '🐾', subcategories: ['Dog Food', 'Cat Food', 'Pet Toys', 'Pet Beds', 'Grooming Supplies'] },
    { name: 'Musical Instruments', icon: '🎸', subcategories: ['Guitars', 'Keyboards', 'Drums', 'Microphones', 'Audio Interfaces'] },
    { name: 'Gaming', icon: '🎮', subcategories: ['Consoles', 'Video Games', 'Gaming PCs', 'Controllers', 'Gaming Accessories'] },
    { name: 'Tools & Hardware', icon: '🛠️', subcategories: ['Power Tools', 'Hand Tools', 'Electrical Supplies', 'Plumbing Supplies'] },
    { name: 'Office Supplies', icon: '🖨️', subcategories: ['Printers', 'Office Chairs', 'Desks', 'Filing Supplies', 'Office Electronics'] }
];

const slugify = (value = '') =>
    value
        .toString()
        .toLowerCase()
        .trim()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');

const normalizeCategory = (input = {}, sortOrder = 0) => ({
    name: input.name?.trim(),
    slug: slugify(input.slug || input.name),
    icon: input.icon || '',
    isActive: input.isActive !== false,
    sortOrder: Number(input.sortOrder ?? sortOrder),
    subcategories: (input.subcategories || [])
        .filter((sub) => sub?.name || typeof sub === 'string')
        .map((sub) => {
            const subName = typeof sub === 'string' ? sub : sub.name;
            return {
                name: subName.trim(),
                slug: slugify(sub.slug || subName)
            };
        })
});

export const ensureDefaultCategories = async () => {
    const count = await Category.countDocuments();
    if (count > 0) return;

    const docs = DEFAULT_CATEGORIES.map((category, index) => normalizeCategory(category, index));
    const categories = await Category.insertMany(docs);
    const subDocs = categories.flatMap((category) => category.subcategories.map((sub, index) => ({ name: sub.name, slug: sub.slug, category: category._id, sortOrder: index })));
    const subcategories = await Subcategory.insertMany(subDocs);

    const catalogAttributes = {
        fashion: ['Size', 'Color', 'Material', 'Gender', 'Fit Type', 'Sleeve Type'],
        shoes: ['Shoe Size', 'Color', 'Material'],
        smartphones: ['Brand', 'RAM', 'Storage', 'Battery', 'Processor', 'Display Size', 'Network Type', 'Color'],
        laptops: ['Brand', 'Processor', 'RAM', 'Storage', 'Graphics Card', 'Screen Size', 'Operating System'],
        'smart-tvs': ['Brand', 'Screen Size', 'Resolution', 'Refresh Rate', 'Smart TV', 'Connectivity'],
        'android-tvs': ['Brand', 'Screen Size', 'Resolution', 'Refresh Rate', 'Smart TV', 'Connectivity'],
        makeup: ['Brand', 'Skin Type', 'Weight', 'Expiry Date'],
        skincare: ['Brand', 'Skin Type', 'Weight', 'Expiry Date'],
        beds: ['Material', 'Width', 'Height', 'Depth', 'Color'],
        sofas: ['Material', 'Width', 'Height', 'Depth', 'Color'],
        'academic-books': ['Author', 'Publisher', 'Language', 'Number Of Pages'],
        novels: ['Author', 'Publisher', 'Language', 'Number Of Pages'],
        'dog-food': ['Brand', 'Flavor', 'Weight', 'Pet Type'],
        'cat-food': ['Brand', 'Flavor', 'Weight', 'Pet Type'],
        consoles: ['Brand', 'Storage', 'Connectivity', 'Platform']
    };
    const attributeDocs = subcategories.flatMap((sub) => {
        const parent = categories.find((category) => String(category._id) === String(sub.category));
        const names = catalogAttributes[sub.slug] || catalogAttributes[parent?.slug] || [];
        return names.map((name, index) => ({ name, key: slugify(name), category: sub.category, subcategory: sub._id, inputType: name.includes('Date') ? 'date' : 'text', isFilterable: true, sortOrder: index }));
    });
    if (attributeDocs.length) await Attribute.insertMany(attributeDocs);
};

export const getCategories = async (_req, res) => {
    try {
        const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 });
        res.json({ success: true, categories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getAdminCategories = async (_req, res) => {
    try {
        const categories = await Category.find({}).sort({ sortOrder: 1, name: 1 });
        res.json({ success: true, categories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const createCategory = async (req, res) => {
    try {
        const payload = normalizeCategory(req.body);
        if (!payload.name) {
            return res.status(400).json({ success: false, message: 'Category name is required' });
        }

        const category = await Category.create(payload);
        if (payload.subcategories.length) {
            await Subcategory.insertMany(payload.subcategories.map((sub, index) => ({ ...sub, category: category._id, sortOrder: index })));
        }
        res.status(201).json({ success: true, category });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateCategory = async (req, res) => {
    try {
        const payload = normalizeCategory(req.body);
        if (!payload.name) {
            return res.status(400).json({ success: false, message: 'Category name is required' });
        }

        const category = await Category.findByIdAndUpdate(req.params.id, payload, { new: true });
        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        res.json({ success: true, category });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        await Subcategory.deleteMany({ category: req.params.id });
        await Attribute.deleteMany({ category: req.params.id });
        res.json({ success: true, message: 'Category deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};