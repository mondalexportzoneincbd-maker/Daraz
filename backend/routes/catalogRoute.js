import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import {
    createAttribute,
    createSubcategory,
    deleteAttribute,
    deleteSubcategory,
    getDynamicFilters,
    listAttributes,
    listSubcategories,
    updateAttribute,
    updateSubcategory
} from '../controllers/catalogController.js';

const router = express.Router();

router.get('/subcategories', listSubcategories);
router.get('/attributes', listAttributes);
router.get('/filters', getDynamicFilters);

router.post('/admin/subcategories', adminAuth, createSubcategory);
router.put('/admin/subcategories/:id', adminAuth, updateSubcategory);
router.delete('/admin/subcategories/:id', adminAuth, deleteSubcategory);
router.get('/admin/subcategories', adminAuth, (req, res, next) => { req.query.admin = 'true'; next(); }, listSubcategories);

router.post('/admin/attributes', adminAuth, createAttribute);
router.put('/admin/attributes/:id', adminAuth, updateAttribute);
router.delete('/admin/attributes/:id', adminAuth, deleteAttribute);
router.get('/admin/attributes', adminAuth, (req, res, next) => { req.query.admin = 'true'; next(); }, listAttributes);

export default router;