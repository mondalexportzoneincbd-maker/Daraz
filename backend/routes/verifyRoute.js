// backend/routes/adminRouter.js␊
import express from 'express';
import { getVerificationRequests, banUser, getAllUsers, unbanUser, approveVerification, rejectVerification, getAllVerifiedUsers, removeVerification } from '../controllers/userController.js';
import adminAuth from '../middleware/adminAuth.js'; 

const verifyRouter = express.Router();

verifyRouter.get('/verification-requests', adminAuth, getVerificationRequests);
verifyRouter.put('/approve-verification/:requestId', adminAuth, approveVerification);
verifyRouter.put('/reject-verification/:requestId', adminAuth, rejectVerification);
verifyRouter.put('/remove-verification/:userId', adminAuth, removeVerification);
verifyRouter.get('/verified-users', adminAuth, getAllVerifiedUsers);

export default verifyRouter;