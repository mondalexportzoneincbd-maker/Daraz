import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import upload from '../middleware/multer.js';
import {
  createPromotionBanner,
  deletePromotionBanner,
  listAdminPromotionBanners,
  publicPromotionBanners,
  updatePromotionBanner
} from '../controllers/promotionBannerController.js';

const router = express.Router();

router.get('/public', publicPromotionBanners);

router.get('/admin', adminAuth, listAdminPromotionBanners);
router.post('/admin', adminAuth, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'mobileImage', maxCount: 1 }]), createPromotionBanner);
router.put('/admin/:id', adminAuth, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'mobileImage', maxCount: 1 }]), updatePromotionBanner);
router.delete('/admin/:id', adminAuth, deletePromotionBanner);

export default router;