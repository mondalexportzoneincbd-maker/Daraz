import mongoose from 'mongoose';

const ChatAttachmentSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  mimetype: { type: String, required: true },
  size: { type: Number, required: true },
  url: { type: String, required: true },
}, { _id: false });

const MessageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
  toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
  senderRole: { type: String, enum: ['user', 'admin', 'seller', 'buyer'], required: true },
  text: { type: String, default: '' },
  attachments: { type: [ChatAttachmentSchema], default: [] },
  read: { type: Boolean, default: false },
  metadata: { type: Object, default: {} },
}, { timestamps: true });

const ConversationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
  department: { type: String, enum: ['support', 'finance'], default: 'support' },
  contactName: { type: String, default: '' },
  contactEmail: { type: String, default: '' },

  // new participant model
  type: { type: String, enum: ['admin_buyer', 'admin_seller', 'buyer_seller'], default: 'admin_buyer' },
  buyerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
  sellerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
  lastMessageAt: { type: Date, default: Date.now },
  lastMessage: { type: String, default: '' },
  unreadByAdmin: { type: Number, default: 0 },
  unreadByBuyer: { type: Number, default: 0 },
  unreadBySeller: { type: Number, default: 0 },

  unreadByUser: { type: Number, default: 0 },

  status: { type: String, enum: ['open', 'closed'], default: 'open' },
}, { timestamps: true });

ConversationSchema.index(
  { type: 1, buyerUserId: 1, sellerUserId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      type: { $in: ['buyer_seller', 'admin_seller'] },
      sellerUserId: { $exists: true, $ne: null },
    },
  }
);
ConversationSchema.index(
  { userId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      type: 'admin_buyer',
      userId: { $exists: true, $ne: null },
    },
  }
);

ConversationSchema.index({ updatedAt: -1 });
MessageSchema.index({ conversationId: 1, createdAt: 1 });

export const Message = mongoose.model('Message', MessageSchema);
export const Conversation = mongoose.model('Conversation', ConversationSchema);
