import express from 'express';
import userAuth from '../middleware/userAuth.js';
import adminAuth from '../middleware/adminAuth.js';
import {
    getPositions,
    submitApplication,
    getMyApplications,
    getAdminApplications,
    getApplicationById,
    updateApplicationStatus,
    deleteApplication,
    getApplicationStats,
    uploadJobDocuments
} from '../controllers/applyjobController.js';

const router = express.Router();

// Public routes
router.get('/positions', getPositions);

// User routes (require authentication)
router.post('/submit', userAuth, uploadJobDocuments, submitApplication);
router.get('/my-applications', userAuth, getMyApplications);

// Admin routes (require admin authentication)
router.get('/admin/applications', adminAuth, getAdminApplications);
router.get('/admin/applications/:id', adminAuth, getApplicationById);
router.put('/admin/applications/:id/status', adminAuth, updateApplicationStatus);
router.delete('/admin/applications/:id', adminAuth, deleteApplication);
router.get('/admin/stats', adminAuth, getApplicationStats);

export default router;