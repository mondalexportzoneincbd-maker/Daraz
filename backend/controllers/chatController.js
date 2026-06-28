import path from 'path';
import { Conversation, Message } from '../models/chatModel.js';
import sellerModel from '../models/Seller.js';
import userModel from '../models/userModel.js';
import { getSocketServer } from '../utils/socketManager.js';

const toObjectIdString = (value) => (value ? String(value) : null);
const normalizeDepartment = (value) => {
  const normalized = String(value || '').trim().toLowerCase();
  return normalized === 'finance' ? 'finance' : 'support';
};

const normalizeAttachments = (req) => {
  const files = Array.isArray(req.files) ? req.files : [];
  return files.map((file) => ({
    filename: file.filename,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    url: `/uploads/chat-files/${file.filename}`,
  }));
};

const buildLastMessage = (text, attachments = []) => {
  if (text?.trim()) return text.trim();
  if (attachments.length > 0) return `📎 ${attachments.length} file(s)`;
  return '';
};

const ensureConversationByType = async ({ type, buyerUserId = null, sellerUserId = null, userId = null }) => {
  const filter = type === 'admin_buyer'
    ? { type: 'admin_buyer', userId }
    : { type, buyerUserId, sellerUserId };

  const seed = {
    type,
    userId: type === 'admin_buyer' ? userId : null,
    buyerUserId: type === 'buyer_seller' ? buyerUserId : null,
    sellerUserId: type === 'buyer_seller' || type === 'admin_seller' ? sellerUserId : null,
  };

  // Backward compatibility: older conversations may exist without an explicit `type` field.
  if (type === 'admin_buyer') {
    if (!userId) throw new Error('userId is required for admin_buyer conversations');

    const participantGuards = {
      $and: [
        { $or: [{ buyerUserId: { $exists: false } }, { buyerUserId: null }] },
        { $or: [{ sellerUserId: { $exists: false } }, { sellerUserId: null }] },
      ],
    };

    const existing = await Conversation.findOne({
      userId,
      ...participantGuards,
      $or: [{ type: 'admin_buyer' }, { type: { $exists: false } }, { type: null }],
    }).sort({ updatedAt: -1 });
    if (existing) return existing;
    try {
      return await Conversation.create(seed);
    } catch (error) {
      console.error('[chat] ensureConversationByType (admin_buyer create) error:', {
        message: error?.message,
        code: error?.code,
        userId,
        seed,
      });

      if (error?.code === 11000) {
        // 1) Try to find an existing conversation that explicitly matches this userId
        const duplicate = await Conversation.findOne({
          userId,
          ...participantGuards,
        }).sort({ updatedAt: -1 });

        if (duplicate) {
          if (duplicate.type !== 'admin_buyer') {
            await Conversation.updateOne({ _id: duplicate._id }, { $set: { type: 'admin_buyer' } });
            duplicate.type = 'admin_buyer';
          }
          return duplicate;
        }

        // 2) If not found, try to migrate a legacy conversation that was created with null participants
        //    (many older records have buyerUserId and sellerUserId null and collide on the unique index)
        const legacyByNullParticipants = await Conversation.findOne({
          $and: [
            { $or: [{ buyerUserId: { $exists: false } }, { buyerUserId: null }] },
            { $or: [{ sellerUserId: { $exists: false } }, { sellerUserId: null }] },
            { $or: [{ type: 'admin_buyer' }, { type: { $exists: false } }, { type: null }] },
          ],
        }).sort({ updatedAt: -1 });

        if (legacyByNullParticipants) {
          const legacyMessageCount = await Message.countDocuments({ conversationId: legacyByNullParticipants._id });
          if (legacyMessageCount === 0) {
            try {
              await Conversation.updateOne({ _id: legacyByNullParticipants._id }, { $set: { userId, type: 'admin_buyer' } });
              legacyByNullParticipants.userId = userId;
              legacyByNullParticipants.type = 'admin_buyer';
              return legacyByNullParticipants;
            } catch (innerErr) {
              console.error('[chat] ensureConversationByType - failed to migrate legacy conversation:', innerErr);
              // fall through to rethrow original error
            }
          }
        }
      }

      throw error;
    }
  }

  try {
    return await Conversation.findOneAndUpdate(filter, { $setOnInsert: seed }, { new: true, upsert: true });
  } catch (error) {
    // Multiple requests can race on first widget load; return the existing conversation if created in parallel.
    if (error?.code === 11000) {
      if (type === 'admin_buyer') {
        const existing = await Conversation.findOne({ type: 'admin_buyer', userId });
        if (existing) return existing;

        // Some legacy records were stored without `type` and can still collide on unique userId indexes.
        // Only migrate records that are truly user↔admin (no buyer/seller participant ids).
        const legacyByUser = await Conversation.findOne({
          userId,
          $or: [{ type: { $exists: false } }, { type: null }, { type: 'admin_buyer' }],
          $and: [
            { $or: [{ buyerUserId: { $exists: false } }, { buyerUserId: null }] },
            { $or: [{ sellerUserId: { $exists: false } }, { sellerUserId: null }] },
          ],
        }).sort({ updatedAt: -1 });
        if (legacyByUser) {
          if (legacyByUser.type !== 'admin_buyer') {
            await Conversation.updateOne({ _id: legacyByUser._id }, { $set: { type: 'admin_buyer' } });
            legacyByUser.type = 'admin_buyer';
          }
          return legacyByUser;
        }
      }
      const existing = await Conversation.findOne(filter);
      if (existing) return existing;
    }
    throw error;
  }
};

const emitConversationMessage = (convo, message) => {
  const io = getSocketServer();
  if (!io) return;

  const conversationRoom = `chat:conversation:${convo._id}`;
  io.to(conversationRoom).emit('chat:message', { conversationId: convo._id, message });
  io.emit(`chat:conversation:${convo._id}:message`, { conversationId: convo._id, message });

  if (convo.buyerUserId) {
    const buyerId = toObjectIdString(convo.buyerUserId);
    io.to(`chat:user:${buyerId}`).emit('chat:message', { conversationId: convo._id, message });
    io.emit(`chat:buyer:${buyerId}:message`, { conversationId: convo._id, message });
  }

  if (convo.sellerUserId) {
    const sellerId = toObjectIdString(convo.sellerUserId);
    io.to(`chat:user:${sellerId}`).emit('chat:message', { conversationId: convo._id, message });
    io.emit(`chat:seller:${sellerId}:message`, { conversationId: convo._id, message });
  }

  if (convo.type === 'admin_buyer') {
    io.to('chat:role:admin').emit('chat:new_message_admin', { conversationId: convo._id, userId: convo.userId, message });
    io.emit('chat:new_message_admin', { conversationId: convo._id, userId: convo.userId, message });
    io.to(`chat:user:${toObjectIdString(convo.userId)}`).emit('chat:new_message_user', { conversationId: convo._id, userId: convo.userId, message });
    io.emit(`chat:new_message_user:${toObjectIdString(convo.userId)}`, { conversationId: convo._id, userId: convo.userId, message });
  }

  if (convo.type === 'admin_seller') {
    io.to('chat:role:admin').emit('chat:new_message_admin_seller', { conversationId: convo._id, sellerUserId: convo.sellerUserId, message });
    io.emit('chat:new_message_admin_seller', { conversationId: convo._id, sellerUserId: convo.sellerUserId, message });
    io.to(`chat:user:${toObjectIdString(convo.sellerUserId)}`).emit('chat:new_message_seller_admin', { conversationId: convo._id, sellerUserId: convo.sellerUserId, message });
  }

  if (convo.type === 'buyer_seller') {
    const buyerId = toObjectIdString(convo.buyerUserId);
    const sellerId = toObjectIdString(convo.sellerUserId);
    io.to(`chat:user:${buyerId}`).emit('chat:new_message_buyer_seller', { conversationId: convo._id, buyerUserId: convo.buyerUserId, sellerUserId: convo.sellerUserId, message });
    io.to(`chat:user:${sellerId}`).emit('chat:new_message_buyer_seller', { conversationId: convo._id, buyerUserId: convo.buyerUserId, sellerUserId: convo.sellerUserId, message });
    io.emit(`chat:buyer_seller:${convo._id}:message`, { conversationId: convo._id, buyerUserId: convo.buyerUserId, sellerUserId: convo.sellerUserId, message });
  }
};

// User sends a message to admin

const createMessage = async ({ convo, senderRole, fromUser, toUser, text, attachments, metadata = {} }) => {
  const lastMessage = buildLastMessage(text, attachments);
  const unreadUpdates = {};

  if (convo.type === 'admin_buyer') {
    if (senderRole === 'admin') {
      unreadUpdates.unreadByBuyer = (convo.unreadByBuyer || 0) + 1;
      unreadUpdates.unreadByUser = (convo.unreadByUser || 0) + 1;
    } else {
      unreadUpdates.unreadByAdmin = (convo.unreadByAdmin || 0) + 1;
    }
  } else if (convo.type === 'admin_seller') {
    if (senderRole === 'admin') unreadUpdates.unreadBySeller = (convo.unreadBySeller || 0) + 1;
    else unreadUpdates.unreadByAdmin = (convo.unreadByAdmin || 0) + 1;
  } else if (convo.type === 'buyer_seller') {
    if (senderRole === 'seller') unreadUpdates.unreadByBuyer = (convo.unreadByBuyer || 0) + 1;
    else unreadUpdates.unreadBySeller = (convo.unreadBySeller || 0) + 1;
  }

  const updatedConvo = await Conversation.findByIdAndUpdate(
    convo._id,
    {
      $set: { lastMessage, lastMessageAt: new Date(), status: 'open', ...unreadUpdates },
    },
    { new: true }
  );

  const msg = await Message.create({
    conversationId: convo._id,
    fromUser,
    toUser,
    senderRole,
    text: text?.trim() || '',
    attachments,
    metadata,
  });

  emitConversationMessage(updatedConvo || convo, msg);
  return msg;
};

const ensureSellerFromUser = async (userId) => sellerModel.findOne({ userId, status: 'approved' });

const getConversationWithAccess = async ({ conversationId, type, actorUserId, actor = 'buyer' }) => {
  const convo = await Conversation.findOne({ _id: conversationId, type });
  if (!convo) return { error: { code: 404, message: 'Conversation not found' } };

  const actorId = toObjectIdString(actorUserId);

  if (type === 'buyer_seller') {
    const isBuyer = toObjectIdString(convo.buyerUserId) === actorId;
    const seller = await ensureSellerFromUser(actorUserId);
    const isSeller = !!seller && toObjectIdString(convo.sellerUserId) === actorId;
    if (!isBuyer && !isSeller) return { error: { code: 403, message: 'Unauthorized' } };
    return { convo, seller };
  }

  if (type === 'admin_seller') {
    if (actor === 'admin') return { convo };
    const seller = await ensureSellerFromUser(actorUserId);
    const isSeller = !!seller && toObjectIdString(convo.sellerUserId) === actorId;
    if (!isSeller) return { error: { code: 403, message: 'Unauthorized' } };
    return { convo, seller };
  }

  return { convo };
};
export const userSendMessage = async (req, res) => {
  try {
    console.debug('[chat] userSendMessage req.userId=', req.userId, 'params=', req.params?.userId, 'bodyKeys=', Object.keys(req.body || {}));
    const userId = req.userId;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized: userId missing' });
    const { text, department, contactName, contactEmail } = req.body;
    const attachments = normalizeAttachments(req);
    if (!text?.trim() && attachments.length === 0) {
      return res.status(400).json({ success: false, message: 'Text or attachment is required' });
    }

    const convo = await ensureConversationByType({ type: 'admin_buyer', userId });
    const contactUpdates = {
      department: normalizeDepartment(department || convo.department),
      contactName: contactName?.trim() || convo.contactName || '',
      contactEmail: contactEmail?.trim() || convo.contactEmail || '',
    };
    const updatedConvo = await Conversation.findByIdAndUpdate(
      convo._id,
      { $set: contactUpdates },
      { new: true }
    );
    const msg = await createMessage({
      convo: updatedConvo || convo,
      senderRole: 'user',
      fromUser: userId,
      toUser: null,
      text,
      attachments,
      metadata: {
        department: contactUpdates.department,
        contactName: contactUpdates.contactName,
        contactEmail: contactUpdates.contactEmail,
      },
    });

    return res.json({ success: true, message: msg, conversation: updatedConvo || convo });
  } catch (err) {
    console.error('[chat] userSendMessage error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const adminSendMessage = async (req, res) => {
  try {
    const { userId, text } = req.body;
    const attachments = normalizeAttachments(req);
    if (!userId || (!text?.trim() && attachments.length === 0)) {
      return res.status(400).json({ success: false, message: 'userId and text/file are required' });
    }

    const user = await userModel.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const convo = await ensureConversationByType({ type: 'admin_buyer', userId });
    const msg = await createMessage({
      convo,
      senderRole: 'admin',
      fromUser: null,
      toUser: userId,
      text,
      attachments,
    });


    return res.json({ success: true, message: msg });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const adminSendMessageByConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { text } = req.body;
    const attachments = normalizeAttachments(req);

    if (!conversationId || (!text?.trim() && attachments.length === 0)) {
      return res.status(400).json({ success: false, message: 'conversationId and text/file are required' });
    }

    const convo = await Conversation.findOne({ _id: conversationId, type: 'admin_buyer' });
    if (!convo) return res.status(404).json({ success: false, message: 'Conversation not found' });

    const msg = await createMessage({
      convo,
      senderRole: 'admin',
      fromUser: null,
      toUser: convo.userId,
      text,
      attachments,
    });

    return res.json({ success: true, conversationId: convo._id, message: msg });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Get conversations (admin)
export const listConversations = async (_req, res) => {
  try {
    const convos = await Conversation.find({ type: 'admin_buyer' }).sort({ updatedAt: -1 }).populate('userId', 'name email');
    return res.json({ success: true, conversations: convos });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Get messages for a conversation (by user or admin)
export const getConversationMessages = async (req, res) => {
  try {
    console.debug('[chat] getConversationMessages req.userId=', req.userId, 'params=', req.params, 'query=', req.query);
    const userId = req.params?.userId || req.userId;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized: userId missing' });
    const convo = await ensureConversationByType({ type: 'admin_buyer', userId });
    const messages = await Message.find({ conversationId: convo._id }).sort({ createdAt: 1 });
    return res.json({ success: true, conversationId: convo._id, conversation: convo, messages });
  } catch (err) {
    console.error('[chat] getConversationMessages error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const getConversationMessagesByConversationId = async (req, res) => {
  try {
    const { conversationId } = req.params;
    if (!conversationId) return res.status(400).json({ success: false, message: 'conversationId is required' });

    const convo = await Conversation.findOne({ _id: conversationId, type: 'admin_buyer' });
    if (!convo) return res.status(404).json({ success: false, message: 'Conversation not found' });

    const messages = await Message.find({ conversationId: convo._id }).sort({ createdAt: 1 });
    return res.json({ success: true, conversationId: convo._id, messages, conversation: convo });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const markRead = async (req, res) => {
  try {
    console.debug('[chat] markRead req.userId=', req.userId, 'params=', req.params, 'body=', { userSide: req.body?.userSide });
    const { userSide } = req.body;
    const userId = req.params?.userId || req.userId;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized: userId missing' });


    const convo = await ensureConversationByType({ type: 'admin_buyer', userId });

    if (userSide === 'admin') {
      await Conversation.updateOne({ _id: convo._id }, { $set: { unreadByAdmin: 0 } });
      await Message.updateMany({ conversationId: convo._id, senderRole: { $in: ['user', 'buyer'] }, read: false }, { $set: { read: true } });
    } else {
      await Conversation.updateOne({ _id: convo._id }, { $set: { unreadByBuyer: 0, unreadByUser: 0 } });
      await Message.updateMany({ conversationId: convo._id, senderRole: 'admin', read: false }, { $set: { read: true } });
    }

    return res.json({ success: true });
  } catch (err) {
    console.error('[chat] markRead error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Buyer ↔ Seller
export const buyerSendToSeller = async (req, res) => {
  try {
    const buyerUserId = req.userId;
    const { sellerId } = req.params;
    const { text } = req.body;
    const attachments = normalizeAttachments(req);

    if (!text?.trim() && attachments.length === 0) {
      return res.status(400).json({ success: false, message: 'Text or file required' });
    }

    const seller = await sellerModel.findById(sellerId);
    if (!seller || seller.status !== 'approved') {
      return res.status(404).json({ success: false, message: 'Seller not found or inactive' });
    }

    const convo = await ensureConversationByType({
      type: 'buyer_seller',
      buyerUserId,
      sellerUserId: seller.userId,
    });

    const msg = await createMessage({
      convo,
      senderRole: 'buyer',
      fromUser: buyerUserId,
      toUser: seller.userId,
      text,
      attachments,
      metadata: { sellerId: seller._id },
    });

    return res.json({ success: true, conversationId: convo._id, message: msg });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const sellerSendToBuyer = async (req, res) => {
  try {
    const seller = await ensureSellerFromUser(req.userId);
    if (!seller) return res.status(403).json({ success: false, message: 'Seller access required' });

    const { buyerId } = req.params;
    const { text } = req.body;
    const attachments = normalizeAttachments(req);

    if (!text?.trim() && attachments.length === 0) {
      return res.status(400).json({ success: false, message: 'Text or file required' });
    }

    const buyer = await userModel.findById(buyerId);
    if (!buyer) return res.status(404).json({ success: false, message: 'Buyer not found' });

    const convo = await ensureConversationByType({
      type: 'buyer_seller',
      buyerUserId: buyerId,
      sellerUserId: seller.userId,
    });

    const msg = await createMessage({
      convo,
      senderRole: 'seller',
      fromUser: seller.userId,
      toUser: buyerId,
      text,
      attachments,
      metadata: { sellerId: seller._id },
    });

    return res.json({ success: true, conversationId: convo._id, message: msg });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const buyerSendToSellerByConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { text } = req.body;
    const attachments = normalizeAttachments(req);
    if (!text?.trim() && attachments.length === 0) {
      return res.status(400).json({ success: false, message: 'Text or file required' });
    }

    const { convo, error } = await getConversationWithAccess({
      conversationId,
      type: 'buyer_seller',
      actorUserId: req.userId,
      actor: 'buyer',
    });
    if (error) return res.status(error.code).json({ success: false, message: error.message });

    const msg = await createMessage({
      convo,
      senderRole: 'buyer',
      fromUser: req.userId,
      toUser: convo.sellerUserId,
      text,
      attachments,
    });

    return res.json({ success: true, conversationId: convo._id, message: msg });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const sellerSendToBuyerByConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { text } = req.body;
    const attachments = normalizeAttachments(req);
    if (!text?.trim() && attachments.length === 0) {
      return res.status(400).json({ success: false, message: 'Text or file required' });
    }

    const { convo, seller, error } = await getConversationWithAccess({
      conversationId,
      type: 'buyer_seller',
      actorUserId: req.userId,
      actor: 'seller',
    });
    if (error) return res.status(error.code).json({ success: false, message: error.message });

    const msg = await createMessage({
      convo,
      senderRole: 'seller',
      fromUser: req.userId,
      toUser: convo.buyerUserId,
      text,
      attachments,
      metadata: seller ? { sellerId: seller._id } : {},
    });

    return res.json({ success: true, conversationId: convo._id, message: msg });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


export const listBuyerSellerConversationsForBuyer = async (req, res) => {
  try {
    const conversations = await Conversation.find({ type: 'buyer_seller', buyerUserId: req.userId })
      .sort({ updatedAt: -1 })
      .populate('sellerUserId', 'name email')
      .populate('buyerUserId', 'name email');

    return res.json({ success: true, conversations });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const listBuyerSellerConversationsForSeller = async (req, res) => {
  try {
    const seller = await ensureSellerFromUser(req.userId);
    if (!seller) return res.status(403).json({ success: false, message: 'Seller access required' });

    const conversations = await Conversation.find({ type: 'buyer_seller', sellerUserId: seller.userId })
      .sort({ updatedAt: -1 })
      .populate('buyerUserId', 'name email')
      .populate('sellerUserId', 'name email');

    return res.json({ success: true, conversations });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getBuyerSellerMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const convo = await Conversation.findOne({ _id: conversationId, type: 'buyer_seller' });
    if (!convo) return res.status(404).json({ success: false, message: 'Conversation not found' });

    const seller = await sellerModel.findOne({ userId: req.userId, status: 'approved' });
    const isBuyer = toObjectIdString(convo.buyerUserId) === req.userId;
    const isSeller = seller && toObjectIdString(convo.sellerUserId) === req.userId;
    if (!isBuyer && !isSeller) return res.status(403).json({ success: false, message: 'Unauthorized' });

    const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });
    return res.json({ success: true, messages, conversation: convo });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Admin ↔ Seller
export const adminSendToSeller = async (req, res) => {
  try {
    const { sellerId } = req.params;
    const { text } = req.body;
    const attachments = normalizeAttachments(req);

    if (!text?.trim() && attachments.length === 0) {
      return res.status(400).json({ success: false, message: 'Text or file required' });
    }

    const seller = await sellerModel.findById(sellerId);
    if (!seller || seller.status !== 'approved') return res.status(404).json({ success: false, message: 'Seller not found' });

    const convo = await ensureConversationByType({ type: 'admin_seller', sellerUserId: seller.userId });
    const msg = await createMessage({ convo, senderRole: 'admin', fromUser: null, toUser: seller.userId, text, attachments, metadata: { sellerId } });

    return res.json({ success: true, conversationId: convo._id, message: msg });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const adminSendToSellerByConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { text } = req.body;
    const attachments = normalizeAttachments(req);

    if (!text?.trim() && attachments.length === 0) {
      return res.status(400).json({ success: false, message: 'Text or file required' });
    }

    const { convo, error } = await getConversationWithAccess({
      conversationId,
      type: 'admin_seller',
      actorUserId: req.userId,
      actor: 'admin',
    });
    if (error) return res.status(error.code).json({ success: false, message: error.message });

    const msg = await createMessage({
      convo,
      senderRole: 'admin',
      fromUser: null,
      toUser: convo.sellerUserId,
      text,
      attachments,
    });

    return res.json({ success: true, conversationId: convo._id, message: msg });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const sellerSendToAdmin = async (req, res) => {
  try {
    const seller = await ensureSellerFromUser(req.userId);
    if (!seller) return res.status(403).json({ success: false, message: 'Seller access required' });

    const { text } = req.body;
    const attachments = normalizeAttachments(req);
    if (!text?.trim() && attachments.length === 0) {
      return res.status(400).json({ success: false, message: 'Text or file required' });
    }

    const convo = await ensureConversationByType({ type: 'admin_seller', sellerUserId: seller.userId });
    const msg = await createMessage({ convo, senderRole: 'seller', fromUser: seller.userId, toUser: null, text, attachments, metadata: { sellerId: seller._id } });

    return res.json({ success: true, conversationId: convo._id, message: msg });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const sellerSendToAdminByConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { text } = req.body;
    const attachments = normalizeAttachments(req);
    if (!text?.trim() && attachments.length === 0) {
      return res.status(400).json({ success: false, message: 'Text or file required' });
    }

    const { convo, seller, error } = await getConversationWithAccess({
      conversationId,
      type: 'admin_seller',
      actorUserId: req.userId,
      actor: 'seller',
    });
    if (error) return res.status(error.code).json({ success: false, message: error.message });

    const msg = await createMessage({
      convo,
      senderRole: 'seller',
      fromUser: req.userId,
      toUser: null,
      text,
      attachments,
      metadata: seller ? { sellerId: seller._id } : {},
    });

    return res.json({ success: true, conversationId: convo._id, message: msg });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const listAdminSellerConversations = async (_req, res) => {
  try {
    const conversations = await Conversation.find({ type: 'admin_seller' })
      .sort({ updatedAt: -1 })
      .populate('sellerUserId', 'name email');

    return res.json({ success: true, conversations });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminSellerMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const convo = await Conversation.findOne({ _id: conversationId, type: 'admin_seller' });
    if (!convo) return res.status(404).json({ success: false, message: 'Conversation not found' });

    const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });
    return res.json({ success: true, messages, conversation: convo });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markBuyerSellerRead = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const convo = await Conversation.findOne({ _id: conversationId, type: 'buyer_seller' });
    if (!convo) return res.status(404).json({ success: false, message: 'Conversation not found' });

    const seller = await sellerModel.findOne({ userId: req.userId, status: 'approved' });
    if (toObjectIdString(convo.buyerUserId) === req.userId) {
      await Conversation.updateOne({ _id: conversationId }, { $set: { unreadByBuyer: 0 } });
      await Message.updateMany({ conversationId, senderRole: 'seller', read: false }, { $set: { read: true } });
    } else if (seller && toObjectIdString(convo.sellerUserId) === req.userId) {
      await Conversation.updateOne({ _id: conversationId }, { $set: { unreadBySeller: 0 } });
      await Message.updateMany({ conversationId, senderRole: { $in: ['buyer', 'user'] }, read: false }, { $set: { read: true } });
    } else {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markAdminSellerRead = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { actor = 'admin' } = req.body;

    if (actor === 'seller') {
      const seller = await ensureSellerFromUser(req.userId);
      if (!seller) return res.status(403).json({ success: false, message: 'Seller access required' });

      const convo = await Conversation.findOne({ _id: conversationId, type: 'admin_seller', sellerUserId: seller.userId });
      if (!convo) return res.status(404).json({ success: false, message: 'Conversation not found' });

      await Conversation.updateOne({ _id: conversationId }, { $set: { unreadBySeller: 0 } });
      await Message.updateMany({ conversationId, senderRole: 'admin', read: false }, { $set: { read: true } });
    } else {
      const convo = await Conversation.findOne({ _id: conversationId, type: 'admin_seller' });
      if (!convo) return res.status(404).json({ success: false, message: 'Conversation not found' });

      await Conversation.updateOne({ _id: conversationId }, { $set: { unreadByAdmin: 0 } });
      await Message.updateMany({ conversationId, senderRole: 'seller', read: false }, { $set: { read: true } });
    }

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const downloadChatFileName = (filePath = '') => path.basename(filePath);
