import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  userSendMessage,
  adminSendMessage,
  adminSendMessageByConversation,
  listConversations,
  getConversationMessages,
  getConversationMessagesByConversationId,
  markRead,
  buyerSendToSeller,
  sellerSendToBuyer,
  buyerSendToSellerByConversation,
  sellerSendToBuyerByConversation,
  listBuyerSellerConversationsForBuyer,
  listBuyerSellerConversationsForSeller,
  getBuyerSellerMessages,
  adminSendToSeller,
  sellerSendToAdmin,
  adminSendToSellerByConversation,
  sellerSendToAdminByConversation,
  listAdminSellerConversations,
  getAdminSellerMessages,
  markBuyerSellerRead,
  markAdminSellerRead,
} from '../controllers/chatController.js';
import userAuth from '../middleware/userAuth.js';
import { requireSellerRole } from '../middleware/roleMiddleware.js';
import adminAuth from '../middleware/adminAuth.js';
import { Conversation } from '../models/chatModel.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const chatUploadDir = path.join(__dirname, '../uploads/chat-files');
if (!fs.existsSync(chatUploadDir)) {
  fs.mkdirSync(chatUploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, chatUploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024, files: 5 },
});

// Legacy Buyer(User) ↔ Admin
router.post('/user/send', userAuth, upload.array('files', 5), userSendMessage);
router.get('/user/conversation', userAuth, async (req, res) => {
  req.params.userId = req.userId;
  return getConversationMessages(req, res);
});
router.post('/user/mark-read', userAuth, async (req, res) => {
  req.params.userId = req.userId;
  req.body.userSide = 'user';
  return markRead(req, res);
});

router.post('/admin/send', adminAuth, upload.array('files', 5), adminSendMessage);
router.post('/admin/conversation/:conversationId/send', adminAuth, upload.array('files', 5), adminSendMessageByConversation);
router.get('/admin/conversations', adminAuth, listConversations);
router.get('/admin/conversation/:userId', adminAuth, getConversationMessages);
router.get('/admin/conversation/by-id/:conversationId/messages', adminAuth, getConversationMessagesByConversationId);
router.post('/admin/conversation/:userId/mark-read', adminAuth, (req, res) => {
  req.body.userSide = 'admin';
  return markRead(req, res);
});
router.post('/admin/conversation/:conversationId/mark-read/by-id', adminAuth, async (req, res) => {
  const convo = await Conversation.findOne({ _id: req.params.conversationId, type: 'admin_buyer' });
  if (!convo) return res.status(404).json({ success: false, message: 'Conversation not found' });
  req.params.userId = String(convo.userId || '');
  req.body.userSide = 'admin';
  return markRead(req, res);
});

// Buyer ↔ Seller
router.post('/buyer/seller/:sellerId/send', userAuth, upload.array('files', 5), buyerSendToSeller);
router.get('/buyer/seller/conversations', userAuth, listBuyerSellerConversationsForBuyer);
router.get('/buyer/seller/conversation/:conversationId/messages', userAuth, getBuyerSellerMessages);
router.post('/buyer/seller/conversation/:conversationId/send', userAuth, upload.array('files', 5), buyerSendToSellerByConversation);
router.post('/buyer/seller/conversation/:conversationId/mark-read', userAuth, markBuyerSellerRead);

router.post('/seller/buyer/:buyerId/send', userAuth, requireSellerRole, upload.array('files', 5), sellerSendToBuyer);
router.get('/seller/buyer/conversations', userAuth, requireSellerRole, listBuyerSellerConversationsForSeller);
router.get('/seller/buyer/conversation/:conversationId/messages', userAuth, requireSellerRole, getBuyerSellerMessages);
router.post('/seller/buyer/conversation/:conversationId/send', userAuth, requireSellerRole, upload.array('files', 5), sellerSendToBuyerByConversation);
router.post('/seller/buyer/conversation/:conversationId/mark-read', userAuth, requireSellerRole, markBuyerSellerRead);


// Admin ↔ Seller
router.post('/seller/admin/send', userAuth, requireSellerRole, upload.array('files', 5), sellerSendToAdmin);
router.get('/seller/admin/conversations', userAuth, requireSellerRole, listAdminSellerConversations);
router.get('/seller/admin/conversation/:conversationId/messages', userAuth, requireSellerRole, getAdminSellerMessages);
router.post('/seller/admin/conversation/:conversationId/send', userAuth, requireSellerRole, upload.array('files', 5), sellerSendToAdminByConversation);
router.post('/seller/admin/conversation/:conversationId/mark-read', userAuth, requireSellerRole, (req, res) => {
  req.body.actor = 'seller';
  return markAdminSellerRead(req, res);
});

router.post('/admin/seller/:sellerId/send', adminAuth, upload.array('files', 5), adminSendToSeller);
router.get('/admin/seller/conversations', adminAuth, listAdminSellerConversations);
router.get('/admin/seller/conversation/:conversationId/messages', adminAuth, getAdminSellerMessages);
router.post('/admin/seller/conversation/:conversationId/send', adminAuth, upload.array('files', 5), adminSendToSellerByConversation);
router.post('/admin/seller/conversation/:conversationId/mark-read', adminAuth, markAdminSellerRead);

export default router;