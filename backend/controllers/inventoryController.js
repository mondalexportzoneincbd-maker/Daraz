import mongoose from 'mongoose';
import Inventory from '../models/inventoryModel.js';
import InventoryAlert from '../models/inventoryAlertModel.js';
import Warehouse from '../models/warehouseModel.js';
import Product from '../models/productModel.js';

const parsePositiveNumber = (value, fallback = 0) => {
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : fallback;
};

const syncProductStock = async (productId) => {
    const [summary] = await Inventory.aggregate([
        { $match: { productId: new mongoose.Types.ObjectId(productId) } },
        { $group: { _id: '$productId', totalQuantity: { $sum: '$quantity' } } },
    ]);

    const totalQuantity = summary?.totalQuantity || 0;
    await Product.findByIdAndUpdate(productId, { stock: totalQuantity });

    return totalQuantity;
};

const evaluateLowStockAlert = async (inventoryDoc) => {
    const isLow = inventoryDoc.quantity <= inventoryDoc.lowStockThreshold;
    const existingOpenAlert = await InventoryAlert.findOne({
        productId: inventoryDoc.productId,
        warehouseId: inventoryDoc.warehouseId,
        status: 'open',
    });

    if (isLow && !existingOpenAlert) {
        await InventoryAlert.create({
            productId: inventoryDoc.productId,
            warehouseId: inventoryDoc.warehouseId,
            quantity: inventoryDoc.quantity,
            threshold: inventoryDoc.lowStockThreshold,
            status: 'open',
        });
    }

    if (!isLow && existingOpenAlert) {
        existingOpenAlert.status = 'resolved';
        existingOpenAlert.resolvedAt = new Date();
        await existingOpenAlert.save();
    }
};

const createWarehouse = async (req, res) => {
    try {
        const { name, code, address, city, country } = req.body;

        if (!name || !code || !address) {
            return res.status(400).json({ success: false, message: 'name, code and address are required' });
        }

        const warehouse = await Warehouse.create({
            name: String(name).trim(),
            code: String(code).trim().toUpperCase(),
            address: String(address).trim(),
            city: String(city || '').trim(),
            country: String(country || '').trim(),
        });

        return res.status(201).json({ success: true, warehouse });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const listWarehouses = async (_req, res) => {
    try {
        const warehouses = await Warehouse.find({}).sort({ createdAt: -1 });
        return res.json({ success: true, warehouses });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateWarehouse = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = {};

        ['name', 'address', 'city', 'country'].forEach((field) => {
            if (req.body[field] !== undefined) updates[field] = String(req.body[field]).trim();
        });

        if (req.body.isActive !== undefined) updates.isActive = Boolean(req.body.isActive);

        const warehouse = await Warehouse.findByIdAndUpdate(id, updates, { new: true });
        if (!warehouse) return res.status(404).json({ success: false, message: 'Warehouse not found' });

        return res.json({ success: true, warehouse });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const upsertInventory = async (req, res) => {
    try {
        const { productId, warehouseId, quantity, lowStockThreshold } = req.body;

        if (!productId || !warehouseId) {
            return res.status(400).json({ success: false, message: 'productId and warehouseId are required' });
        }

        const [product, warehouse] = await Promise.all([
            Product.findById(productId),
            Warehouse.findById(warehouseId),
        ]);

        if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
        if (!warehouse) return res.status(404).json({ success: false, message: 'Warehouse not found' });

        const normalizedQuantity = parsePositiveNumber(quantity, 0);
        const normalizedThreshold = parsePositiveNumber(lowStockThreshold, 5);

        const inventory = await Inventory.findOneAndUpdate(
            { productId, warehouseId },
            {
                quantity: normalizedQuantity,
                lowStockThreshold: normalizedThreshold,
                lastRestockedAt: normalizedQuantity > 0 ? new Date() : null,
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        await evaluateLowStockAlert(inventory);
        const totalStock = await syncProductStock(productId);

        return res.json({ success: true, inventory, totalStock });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const transferInventory = async (req, res) => {
    try {
        const { productId, fromWarehouseId, toWarehouseId, quantity } = req.body;
        const transferQty = parsePositiveNumber(quantity, -1);

        if (!productId || !fromWarehouseId || !toWarehouseId || transferQty <= 0) {
            return res.status(400).json({ success: false, message: 'productId, fromWarehouseId, toWarehouseId and quantity are required' });
        }

        if (fromWarehouseId === toWarehouseId) {
            return res.status(400).json({ success: false, message: 'Source and destination warehouses must be different' });
        }

        const [fromInventory, toInventory] = await Promise.all([
            Inventory.findOne({ productId, warehouseId: fromWarehouseId }),
            Inventory.findOne({ productId, warehouseId: toWarehouseId }),
        ]);

        if (!fromInventory || fromInventory.quantity < transferQty) {
            return res.status(400).json({ success: false, message: 'Insufficient stock in source warehouse' });
        }

        fromInventory.quantity -= transferQty;
        await fromInventory.save();

        const destination = toInventory || new Inventory({
            productId,
            warehouseId: toWarehouseId,
            quantity: 0,
            lowStockThreshold: fromInventory.lowStockThreshold,
        });

        destination.quantity += transferQty;
        destination.lastRestockedAt = new Date();
        await destination.save();

        await Promise.all([
            evaluateLowStockAlert(fromInventory),
            evaluateLowStockAlert(destination),
        ]);

        const totalStock = await syncProductStock(productId);

        return res.json({
            success: true,
            message: 'Inventory transferred successfully',
            fromInventory,
            toInventory: destination,
            totalStock,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getProductInventory = async (req, res) => {
    try {
        const { productId } = req.params;

        const inventory = await Inventory.find({ productId })
            .populate('warehouseId', 'name code address city country isActive')
            .sort({ quantity: -1 });

        const totalStock = inventory.reduce((sum, item) => sum + item.quantity, 0);

        return res.json({ success: true, totalStock, inventory });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getLowStockAlerts = async (_req, res) => {
    try {
        const openAlerts = await InventoryAlert.find({ status: 'open' })
            .populate('productId', 'name category sku stock')
            .populate('warehouseId', 'name code city country')
            .sort({ createdAt: -1 });

        return res.json({ success: true, count: openAlerts.length, alerts: openAlerts });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getInventoryOverview = async (_req, res) => {
    try {
        const overview = await Inventory.aggregate([
            {
                $group: {
                    _id: '$warehouseId',
                    productCount: { $sum: 1 },
                    totalUnits: { $sum: '$quantity' },
                    lowStockProducts: {
                        $sum: {
                            $cond: [{ $lte: ['$quantity', '$lowStockThreshold'] }, 1, 0],
                        },
                    },
                },
            },
            {
                $lookup: {
                    from: 'warehouses',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'warehouse',
                },
            },
            {
                $unwind: {
                    path: '$warehouse',
                    preserveNullAndEmptyArrays: true,
                },
            },
            {
                $project: {
                    warehouseId: '$_id',
                    _id: 0,
                    productCount: 1,
                    totalUnits: 1,
                    lowStockProducts: 1,
                    warehouseName: '$warehouse.name',
                    warehouseCode: '$warehouse.code',
                    city: '$warehouse.city',
                    country: '$warehouse.country',
                },
            },
            { $sort: { totalUnits: -1 } },
        ]);

        return res.json({ success: true, overview });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export {
    createWarehouse,
    listWarehouses,
    updateWarehouse,
    upsertInventory,
    transferInventory,
    getProductInventory,
    getLowStockAlerts,
    getInventoryOverview,
};