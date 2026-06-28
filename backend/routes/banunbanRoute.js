import express from 'express';
import {
  getAllUsers,
  removeUserByAdmin,
  banUser,
  unbanUser,
  unlockUser,
  setMembershipTier,
  getBanHistory,
  getModerationOverview,
} from '../controllers/userController.js';
import {
  getAdminNotificationHistory,
  sendAdminNotification,
} from '../controllers/notificationController.js';
import adminAuth from '../middleware/adminAuth.js';
import upload from '../middleware/multer.js';

const banunbanRouter = express.Router();

banunbanRouter.get('/all-users', adminAuth, getAllUsers);
banunbanRouter.delete('/remove-user/:userId', adminAuth, removeUserByAdmin);
banunbanRouter.put('/ban-user/:userId', adminAuth, banUser);
banunbanRouter.put('/unban-user/:userId', adminAuth, unbanUser);
banunbanRouter.put('/unlock-user/:userId', adminAuth, unlockUser);
banunbanRouter.put('/membership-tier/:userId', adminAuth, setMembershipTier);
banunbanRouter.get('/ban-history/:userId', adminAuth, getBanHistory);
banunbanRouter.get('/moderation/overview', adminAuth, getModerationOverview);
banunbanRouter.post('/notifications/send', adminAuth, upload.single('image'), sendAdminNotification);
banunbanRouter.get('/notifications/history', adminAuth, getAdminNotificationHistory);

export default banunbanRouter;