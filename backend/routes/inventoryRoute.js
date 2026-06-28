import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import {
    createWarehouse,
    listWarehouses,
    updateWarehouse,
    upsertInventory,
    transferInventory,
    getProductInventory,
    getLowStockAlerts,
    getInventoryOverview,
} from '../controllers/inventoryController.js';

const inventoryRouter = express.Router();

inventoryRouter.post('/warehouses', adminAuth, createWarehouse);
inventoryRouter.get('/warehouses', adminAuth, listWarehouses);
inventoryRouter.patch('/warehouses/:id', adminAuth, updateWarehouse);

inventoryRouter.post('/stock', adminAuth, upsertInventory);
inventoryRouter.post('/transfer', adminAuth, transferInventory);
inventoryRouter.get('/product/:productId', adminAuth, getProductInventory);

inventoryRouter.get('/alerts/low-stock', adminAuth, getLowStockAlerts);
inventoryRouter.get('/overview', adminAuth, getInventoryOverview);

export default inventoryRouter;