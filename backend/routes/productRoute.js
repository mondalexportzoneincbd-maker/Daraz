import express from 'express';
import { listProducts, addProduct, removeProduct, singleProduct, getProductById, getLowStockProducts, getLimitedEdition, getRecommendations, addFlashSale, getFlashSales } from '../controllers/productController.js';
import upload from '../middleware/multer.js';
import adminAuth from '../middleware/adminAuth.js';
import userAuth from '../middleware/userAuth.js';

const productRouter = express.Router();

productRouter.post('/add', adminAuth, upload.fields([{ name: 'image1', maxCount: 1 }, { name: 'image2', maxCount: 1 }, { name: 'image3', maxCount: 1 }, { name: 'image4', maxCount: 1 }, { name: 'images', maxCount: 4 }]), addProduct);
productRouter.post('/remove', adminAuth, removeProduct);
productRouter.post('/single', singleProduct);
productRouter.get('/list', listProducts);
productRouter.get('/low-stock', adminAuth, getLowStockProducts);
productRouter.get('/flash-sales', getFlashSales);
productRouter.put('/add-flash-sale/:productId', userAuth, addFlashSale);
productRouter.get('/recommendations', getRecommendations);
productRouter.get('/recommendations/for-you', userAuth, getRecommendations);
productRouter.get('/:id/limited', getLimitedEdition);
productRouter.get('/:id', getProductById);

export default productRouter;