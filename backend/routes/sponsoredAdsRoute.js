import express from 'express';
import userAuth from '../middleware/userAuth.js';
import adminAuth from '../middleware/adminAuth.js';
import { requireAdminRole, requireSellerRole } from '../middleware/roleMiddleware.js';
import {
    approveCampaign,
    billSponsoredClick,
    createCampaign,
    getAllCampaigns,
    getFeaturedCampaigns,
    getSettings,
    getMyCampaigns,
    getPublicSettings,
    rejectCampaign,
    toggleCampaign,
    updateCampaign,
    updateSettings,
} from '../controllers/sponsoredAdsController.js';

const router = express.Router();

// Seller routes
router.post('/create', userAuth, requireSellerRole, createCampaign);
router.get('/mine', userAuth, requireSellerRole, getMyCampaigns);
router.put('/:id', userAuth, requireSellerRole, updateCampaign);
router.patch('/:id/toggle', userAuth, requireSellerRole, toggleCampaign);

// Admin routes
router.get('/all', adminAuth, requireAdminRole, getAllCampaigns);
router.get('/settings', adminAuth, requireAdminRole, getSettings);
router.get('/public-settings', getPublicSettings);
router.patch('/:id/approve', adminAuth, requireAdminRole, approveCampaign);
router.patch('/:id/reject', adminAuth, requireAdminRole, rejectCampaign);
router.patch('/settings', adminAuth, requireAdminRole, updateSettings);

// Public routes
router.get('/featured', getFeaturedCampaigns);
router.post('/click', billSponsoredClick);

export default router;