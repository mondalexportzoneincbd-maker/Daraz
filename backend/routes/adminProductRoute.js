import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import { setLimitedEdition, listPendingProducts, reviewProductApproval } from '../controllers/productController.js';

const router = express.Router();

router.use(adminAuth);

router.get('/products', listPendingProducts);
router.put('/products/:id/review', reviewProductApproval);
router.put('/:id/limited', setLimitedEdition);

export default router;