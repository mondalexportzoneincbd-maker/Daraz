import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  getCategories,
  updateCategory
} from '../controllers/categoryController.js';

const router = express.Router();

router.get('/', getCategories);
router.get('/admin', adminAuth, getAdminCategories);
router.post('/admin', adminAuth, createCategory);
router.put('/admin/:id', adminAuth, updateCategory);
router.delete('/admin/:id', adminAuth, deleteCategory);

export default router;