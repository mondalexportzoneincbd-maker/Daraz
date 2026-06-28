 
import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import { getActivityLogs, getAdminActionLogs, getSecurityOverview } from '../controllers/securityController.js';
import { roleBasedAccess } from '../middleware/security.js';

const securityRouter = express.Router();

securityRouter.get('/overview', adminAuth, roleBasedAccess('admin'), getSecurityOverview);
securityRouter.get('/activity-logs', adminAuth, roleBasedAccess('admin'), getActivityLogs);
securityRouter.get('/admin-action-logs', adminAuth, roleBasedAccess('admin'), getAdminActionLogs);

export default securityRouter;