import express from 'express';
import {
    createDynamicProduct,
    getAllDynamicProducts,
    getDynamicProductById,
} from '../controllers/dynamicProductController.js';

const router = express.Router();

router.get('/', getAllDynamicProducts);
router.get('/:id', getDynamicProductById);
router.post('/', createDynamicProduct);

export default router;