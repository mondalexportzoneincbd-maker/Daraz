import express from 'express';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import path from 'path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import 'dotenv/config';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';

import connectDB from './config/mongodb.js';
import connectCloudinary from './config/cloudinary.js';
import productRouter from './routes/productRoute.js';
import cartRouter from './routes/cartRoute.js';
import orderRouter from './routes/orderRoute.js';
import userRouter from './routes/userRoute.js';
import adminRouter from './routes/verifyRoute.js';
import banunbanRouter from './routes/banunbanRoute.js';
import reviewRouter from './routes/reviewRoute.js';
import sendMassageRouter from './routes/sendMessageRoute.js';
import subscribeRouter from './routes/subscribeRoute.js';
import applyjobRouter from './routes/applyjobRoute.js';
import couponRoutes from "./routes/couponRoute.js";
import adminCouponRoute from "./routes/adminCouponRoute.js";
import adminProductRoute from './routes/adminProductRoute.js';
import scheduleBirthdayCoupons from "./utils/birthdayCoupons.js";
import smsRouter from './routes/smsRoute.js';
import sizeRouter from './routes/sizeRoute.js';
import paymentRouter from "./routes/paymentRoutes.js";
import chatRouter from './routes/chatRoute.js';
import sellerRoutes from './routes/sellerRoutes.js';
import categoryRouter from './routes/categoryRoute.js';
import catalogRouter from './routes/catalogRoute.js';
import promotionBannerRouter from './routes/promotionBannerRoute.js';
import inventoryRouter from './routes/inventoryRoute.js';
import affiliateRouter from './routes/affiliateRoute.js';
import sponsoredAdsRouter from './routes/sponsoredAdsRoute.js';
import securityRouter from './routes/securityRoute.js';
import locationProductsRouter from './routes/locationProductsRoute.js';
import shippingInfoRouter from './routes/shippingInfoRoute.js';
import dynamicProductRouter from './routes/dynamicProductRoute.js';
import systemRouter from './routes/systemRoute.js';
import membershipRouter from './routes/membershipRoutes.js';
import { ensureDefaultCategories } from './controllers/categoryController.js';
// Import Visitor Models
import { VisitorSession, VisitorStats } from './models/Visitor.js';
import { setSocketServer } from './utils/socketManager.js';
import cron from 'node-cron';
import { closeExpiredSponsoredAds } from './controllers/sponsoredAdsController.js';
import { expireFlashSales } from './controllers/productController.js';
import {
  apiRateLimiter,
  authRateLimiter,
  xssProtection,
  issueCsrfToken,
  csrfProtection,
  csrfTokenHandler,
  attachRequestIdentity,
  activityLogger,
  adminActionLogger,
} from './middleware/security.js';

const app = express();
const server = createServer(app);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const frontendBaseUrl = process.env.FRONTEND_URL || 'https://mondalexportzone.netlify.app';

// ✅ Socket.io Setup
const allowedOrigins = [
  "https://daraz-3bx1.onrender.com",
  "https://mondalexportzone.netlify.app",
  process.env.ADMIN_URL || "https://mezadmin.netlify.app",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
].filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: function (origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      if (process.env.NODE_ENV === 'development') {
        callback(null, true);
        return;
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST"],
    allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'X-Requested-With', 'Accept']
  }
});

setSocketServer(io);
const activeCalls = new Map();
// ✅ Trust proxy (for secure cookies on Render)
app.set('trust proxy', 1);

// ✅ Setup
const PORT = process.env.PORT || 4000;
connectDB();
connectCloudinary();
scheduleBirthdayCoupons();
ensureDefaultCategories().catch((error) => console.log('Category seed failed:', error.message));

cron.schedule('*/30 * * * *', () => {
  closeExpiredSponsoredAds().catch((error) => {
    console.log('Failed to auto-close sponsored ads:', error.message);
  });
});

cron.schedule('* * * * *', () => {
  expireFlashSales().catch((error) => {
    console.log('Failed to auto-expire flash sales:', error.message);
  });
});

// SMTP connectivity check at startup
import transporter from './config/nodemailer.js';
transporter.verify((err, success) => {
  // Silent verification
});

// ✅ CORS Middleware
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) {
      callback(null, true);
      return;
    }
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    if (process.env.NODE_ENV === 'development') {
      callback(null, true);
      return;
    }
    callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'token',
    'x-csrf-token',
    'X-CSRF-Token',
    'x-delivery-location',
    'X-Delivery-Location'
  ],
  exposedHeaders: ['set-cookie']
}));

// ✅ Middleware
app.use(express.json());
app.use(cookieParser());
app.use(apiRateLimiter);
app.use(xssProtection);
app.use(issueCsrfToken);
app.use(attachRequestIdentity);
app.use(activityLogger);
app.get('/api/security/csrf-token', csrfTokenHandler);

// ✅ Serve static files - THIS IS THE CRITICAL ADDITION
// This allows accessing files from the uploads directory via URLs like /uploads/filename.pdf
const uploadPath = path.join(__dirname, "uploads");

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// ✅ Track real-time connected clients
const connectedClients = new Map();

// ✅ Track current day for daily reset
let currentDay = new Date().getDate();

// ✅ Utility function to get start of day
const getStartOfDay = () => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
};

// ✅ Check and perform daily reset if needed
const checkAndResetDailyStats = async () => {
  try {
    const now = new Date();
    const today = now.getDate();

    // Check if day has changed (after 12:00 AM)
    if (today !== currentDay) {
      // Update current day
      currentDay = today;

      // Reset today's visits in stats but keep total visits
      const stats = await VisitorStats.findOne();
      if (stats) {
        stats.todayVisits = 0;
        stats.lastUpdated = new Date();
        await stats.save();

        // Broadcast the updated stats to all clients
        const updatedStats = await updateRealTimeStats();
        io.emit('visitorUpdate', updatedStats);
      }
    }
  } catch (error) {
    // Silent error handling
  }
};

// ✅ Update REAL-TIME visitor stats (uses actual connected clients)
const updateRealTimeStats = async () => {
  try {
    const startOfDay = getStartOfDay();

    // Check for daily reset first
    await checkAndResetDailyStats();

    // REAL-TIME: Use actual connected clients for online users
    const onlineUsers = connectedClients.size;

    // Database counts for historical data
    const totalVisits = await VisitorSession.countDocuments();
    const todayVisits = await VisitorSession.countDocuments({
      firstVisit: { $gte: startOfDay }
    });
    const uniqueVisitors = await VisitorSession.distinct('sessionId').then(ids => ids.length);

    // Update stats in database
    const stats = await VisitorStats.findOneAndUpdate(
      {},
      {
        onlineUsers,
        totalVisits,
        todayVisits,
        uniqueVisitors,
        lastUpdated: new Date()
      },
      { upsert: true, new: true }
    );

    return {
      onlineUsers,
      totalVisits,
      todayVisits,
      uniqueVisitors
    };
  } catch (error) {
    return { onlineUsers: 0, totalVisits: 0, todayVisits: 0, uniqueVisitors: 0 };
  }
};

// ✅ Socket.io Connection Handling - REAL-TIME VERSION
io.on('connection', async (socket) => {
  // Calls use the authenticated socket identity, never a client-supplied user id.
  // Chat/visitor sockets may still connect anonymously, but anonymous sockets cannot
  // participate in call signalling.
  const token = socket.handshake.auth?.token
    || socket.handshake.headers.authorization?.replace(/^Bearer\s+/i, '')
    || socket.handshake.query.token;
  try {
    const identity = jwt.verify(token, process.env.JWT_SECRET);
    socket.data.userId = identity.id ? String(identity.id) : null;
    socket.data.role = identity.role || 'user';
    if (socket.data.userId) socket.join(`call:user:${socket.data.userId}`);
  } catch {
    socket.data.userId = null;
    socket.data.role = null;
  }
  const sessionId = socket.handshake.query.sessionId;
  const isReconnect = socket.handshake.query.isReconnect === 'true';
  const userAgent = socket.handshake.headers['user-agent'];
  const ip = socket.handshake.headers['x-forwarded-for'] || socket.conn.remoteAddress;
  const referrer = socket.handshake.headers.referer || 'Direct';

  // Store client in real-time tracking
  connectedClients.set(socket.id, {
    sessionId,
    connectedAt: new Date(),
    userAgent,
    ip,
    isReconnect
  });

  try {
    // Check for daily reset first
    await checkAndResetDailyStats();

    // Check if session already exists in database
    let session = await VisitorSession.findOne({ sessionId });
    let isNewVisitor = false;

    if (!session) {
      // New visitor - create session in database
      session = new VisitorSession({
        sessionId,
        userAgent,
        ipAddress: ip,
        referrer: referrer,
        landingPage: referrer
      });
      await session.save();
      isNewVisitor = true;
    } else if (!isReconnect) {
      // Returning visitor (not a refresh) - update last active
      session.lastActive = new Date();
      session.isActive = true;
      await session.save();
    } else {
      // This is a page refresh - don't count as new visit, just update activity
      session.lastActive = new Date();
      session.isActive = true;
      await session.save();
    }

    // Update REAL-TIME stats and broadcast to ALL clients
    const stats = await updateRealTimeStats();
    io.emit('visitorUpdate', stats);

  } catch (error) {
    // Silent error handling
  }

  socket.on('chat:join', ({ userId, role } = {}) => {
    if (socket.data.userId) socket.join(`chat:user:${socket.data.userId}`);
    if (socket.data.role === 'admin' && role === 'admin') socket.join('chat:role:admin');
  });

  socket.on('notification:join', ({ userId } = {}) => {
    if (!userId) return;
    socket.join(`user:${userId}`);
  });

  socket.on('chat:join_conversation', ({ conversationId } = {}) => {
    if (conversationId) socket.join(`chat:conversation:${conversationId}`);
  });

  socket.on('chat:typing', ({ conversationId, fromRole, toRole, userId, typing } = {}) => {
    if (!conversationId) return;
    socket.to(`chat:conversation:${conversationId}`).emit('chat:typing', {
      conversationId,
      fromRole,
      toRole,
      userId,
      typing: Boolean(typing),
    });
  });

  socket.on('call:start', ({ recipientId, callType } = {}, acknowledge = () => {}) => {
    if (socket.data.role !== 'admin' || !socket.data.userId || !recipientId) {
      return acknowledge({ ok: false, error: 'Only authenticated admins can start calls.' });
    }
    if (!['audio', 'video'].includes(callType)) {
      return acknowledge({ ok: false, error: 'Invalid call type.' });
    }

    const callId = randomUUID();
    const call = { callId, adminId: socket.data.userId, userId: String(recipientId), callType };
    activeCalls.set(callId, call);
    io.to(`call:user:${call.userId}`).emit('call:incoming', {
      callId,
      callType,
      adminName: 'Support',
    });
    acknowledge({ ok: true, callId });
  });

  socket.on('call:answer', ({ callId, accepted } = {}) => {
    const call = activeCalls.get(callId);
    if (!call || socket.data.role === 'admin' || socket.data.userId !== call.userId) return;
    io.to(`call:user:${call.adminId}`).emit('call:answered', { callId, accepted: Boolean(accepted) });
    if (!accepted) activeCalls.delete(callId);
  });

  socket.on('call:signal', ({ callId, signal } = {}) => {
    const call = activeCalls.get(callId);
    if (!call || !signal || !socket.data.userId) return;
    const isAdmin = socket.data.role === 'admin' && socket.data.userId === call.adminId;
    const isUser = socket.data.role !== 'admin' && socket.data.userId === call.userId;
    if (!isAdmin && !isUser) return;
    const destinationId = isAdmin ? call.userId : call.adminId;
    io.to(`call:user:${destinationId}`).emit('call:signal', { callId, signal });
  });

  socket.on('call:end', ({ callId } = {}) => {
    const call = activeCalls.get(callId);
    if (!call || !socket.data.userId || ![call.adminId, call.userId].includes(socket.data.userId)) return;
    activeCalls.delete(callId);
    const destinationId = socket.data.userId === call.adminId ? call.userId : call.adminId;
    io.to(`call:user:${destinationId}`).emit('call:ended', { callId });
  });

  // Handle disconnect
  socket.on('disconnect', async (reason) => {
    for (const [callId, call] of activeCalls) {
      if (socket.data.userId && [call.adminId, call.userId].includes(socket.data.userId)) {
        activeCalls.delete(callId);
        const destinationId = socket.data.userId === call.adminId ? call.userId : call.adminId;
        io.to(`call:user:${destinationId}`).emit('call:ended', { callId });
      }
    }
    // Remove from real-time tracking
    connectedClients.delete(socket.id);

    // Update stats immediately after disconnect
    try {
      const stats = await updateRealTimeStats();
      io.emit('visitorUpdate', stats);
    } catch (error) {
      // Silent error handling
    }
  });
});

// ✅ Cleanup inactive database sessions (keep for historical data)
const cleanupInactiveSessions = async () => {
  try {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    await VisitorSession.updateMany(
      { lastActive: { $lt: fiveMinutesAgo } },
      { isActive: false }
    );
  } catch (error) {
    // Silent error handling
  }
};

// ✅ Periodic check for daily reset (every minute)
const checkDailyReset = () => {
  setInterval(async () => {
    await checkAndResetDailyStats();
  }, 60000); // Check every minute
};

// Start the daily reset checker
checkDailyReset();

// Run cleanup every 5 minutes
setInterval(cleanupInactiveSessions, 5 * 60 * 1000);

// ✅ API route to get current visitor stats
app.get('/api/visitors', async (req, res) => {
  try {
    // Check for daily reset first
    await checkAndResetDailyStats();

    const stats = await VisitorStats.findOne() || {
      onlineUsers: 0,
      totalVisits: 0,
      todayVisits: 0,
      uniqueVisitors: 0
    };

    // Include real-time connection count and day info
    const realTimeStats = {
      ...stats.toObject?.() || stats,
      realTimeConnected: connectedClients.size,
      currentDay: currentDay,
      serverTime: new Date().toISOString(),
      nextReset: new Date(new Date().setDate(currentDay + 1)).setHours(0, 0, 0, 0) // Next reset time
    };

    res.json(realTimeStats);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch visitor stats',
      onlineUsers: 0,
      totalVisits: 0,
      todayVisits: 0,
      uniqueVisitors: 0,
      realTimeConnected: connectedClients.size,
      currentDay: currentDay
    });
  }
});

// ✅ Manual reset endpoint (for testing)
app.post('/api/visitors/reset-daily', async (req, res) => {
  try {
    currentDay = new Date().getDate();

    const stats = await VisitorStats.findOne();
    if (stats) {
      stats.todayVisits = 0;
      stats.lastUpdated = new Date();
      await stats.save();
    }

    const updatedStats = await updateRealTimeStats();
    io.emit('visitorUpdate', updatedStats);

    res.json({
      message: 'Daily stats reset successfully',
      stats: updatedStats
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reset daily stats' });
  }
});

// ✅ New API route to see connected clients (for debugging)
app.get('/api/connected-clients', (req, res) => {
  const clients = Array.from(connectedClients.entries()).map(([socketId, data]) => ({
    socketId: socketId.substring(0, 8) + '...',
    ...data,
    connectedAt: data.connectedAt.toISOString()
  }));

  res.json({
    totalConnected: connectedClients.size,
    clients,
    currentDay: currentDay,
    serverTime: new Date().toISOString(),
    nextReset: new Date(new Date().setDate(currentDay + 1)).setHours(0, 0, 0, 0)
  });
});

// ✅ Debug endpoint to check if file exists
app.get('/api/debug/file/:folder/:filename', async (req, res) => {
  try {
    const { folder, filename } = req.params;
    const filePath = path.join(__dirname, 'uploads', folder, filename);
    const fs = await import('fs');

    if (fs.existsSync(filePath)) {
      res.json({
        exists: true,
        path: filePath,
        url: `/uploads/${folder}/${filename}`,
        size: fs.statSync(filePath).size
      });
    } else {
      res.json({
        exists: false,
        path: filePath,
        message: 'File not found'
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Your existing routes
app.use('/api/user/register', authRateLimiter);
app.use('/api/user/admin', authRateLimiter);
app.use('/api/user/send-reset-otp', authRateLimiter);
app.use('/api/user/reset-password', authRateLimiter);

app.use(csrfProtection);

app.use('/api/product', productRouter);
app.use('/api/dynamic-products', dynamicProductRouter);
app.use('/api/products', locationProductsRouter);
app.use('/api/shipping-info', shippingInfoRouter);
app.use('/api/cart', cartRouter);
app.use('/api/order', orderRouter);
app.use('/api/admin', adminActionLogger('admin_management'), adminRouter);
app.use('/api/admin', adminActionLogger('admin_ban_unban'), banunbanRouter);
app.use('/api/admin/product', adminActionLogger('admin_product_management'), adminProductRoute);
app.use('/api/review', reviewRouter);
app.use('/api/user/contact', sendMassageRouter);
app.use('/api/user', subscribeRouter);
app.use('/api/user/apply', applyjobRouter);
app.use('/api/user', userRouter);
app.use("/api/coupon", couponRoutes);
app.use("/api/admin/coupons", adminActionLogger('admin_coupon_management'), adminCouponRoute);
app.use('/api/sms', smsRouter);
app.use('/api/size', sizeRouter);
app.use("/api/payment", paymentRouter);
app.use('/api/chat', chatRouter);
app.use('/api/seller', sellerRoutes);
app.use('/api/membership', membershipRouter);
app.use('/api/category', categoryRouter);
app.use('/api/catalog', catalogRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/promotions', promotionBannerRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/affiliate', affiliateRouter);
app.use('/api/sponsored-ads', sponsoredAdsRouter);
app.use('/api/admin/security', adminActionLogger('admin_security_audit'), securityRouter);
app.use('/api/admin/system', adminActionLogger('admin_system_monitoring'), systemRouter);

const redirectToFrontendSellerPage = (req, res) => {
  const sellerPath = req.originalUrl || '/seller/dashboard';
  res.redirect(302, `${frontendBaseUrl}${sellerPath}`);
};

app.get('/seller', redirectToFrontendSellerPage);
app.get('/seller/dashboard', redirectToFrontendSellerPage);
app.get('/seller/*splat', redirectToFrontendSellerPage);

// Temporary email test endpoint (remove after diagnostics)
app.post('/api/email-test', async (req, res) => {
  try {
    const to = req.body?.to || process.env.SENDER_EMAIL;
    const info = await transporter.sendEmail({
      from: `"Mondal Export Zone" <${process.env.SENDER_EMAIL}>`,
      to,
      subject: 'SMTP Test - Mondal Export Zone',
      html: `<p>This is a test email from the live backend at ${new Date().toISOString()}.</p>`
    });
    res.json({
      success: true, info: {
        messageId: info?.messageId,
        accepted: info?.accepted,
        rejected: info?.rejected,
        response: info?.response,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err?.message || String(err) });
  }
});

// ✅ Enhanced test route with real-time info
app.get('/', async (req, res) => {
  try {
    const stats = await VisitorStats.findOne() || {
      onlineUsers: 0,
      totalVisits: 0,
      todayVisits: 0
    };

    const nextResetTime = new Date(new Date().setDate(currentDay + 1)).setHours(0, 0, 0, 0);

    res.send(`
      <html>
        <head>
          <title>API Status - Real-time Visitors</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .stats { background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 10px 0; }
            .real-time { background: #e8f5e8; border-left: 4px solid #4CAF50; }
            .historical { background: #e3f2fd; border-left: 4px solid #2196F3; }
            .reset-info { background: #fff3cd; border-left: 4px solid #ffc107; }
            .file-test { background: #f0f0f0; border-left: 4px solid #9c27b0; margin-top: 20px; }
            button { padding: 10px 20px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer; }
            input { padding: 8px; width: 300px; margin-right: 10px; }
          </style>
        </head>
        <body>
          <h1>API Working ✅</h1>
          
          <div class="stats reset-info">
            <h2>🕛 Daily Reset Information:</h2>
            <p><strong>Current Day:</strong> ${currentDay}</p>
            <p><strong>Next Reset:</strong> ${new Date(nextResetTime).toLocaleString()}</p>
            <p><strong>Server Time:</strong> ${new Date().toLocaleString()}</p>
            <p><a href="/api/visitors/reset-daily" style="color: #007bff;">🔁 Manual Reset (Testing)</a></p>
          </div>
          
          <div class="stats real-time">
            <h2>🔴 Real-time Statistics (Live):</h2>
            <p><strong>Connected Clients:</strong> ${connectedClients.size}</p>
            <p><strong>Socket.io Connections:</strong> ${io.engine.clientsCount}</p>
          </div>
          
          <div class="stats historical">
            <h2>📊 Historical Statistics (Database):</h2>
            <p><strong>Online Users (DB):</strong> ${stats.onlineUsers}</p>
            <p><strong>Total Visits:</strong> ${stats.totalVisits}</p>
            <p><strong>Today's Visits:</strong> ${stats.todayVisits}</p>
          </div>

          <div class="stats file-test">
            <h2>📁 File Upload Test:</h2>
            <p>Static files are being served from: <code>/uploads/</code></p>
            <p>Test a file:</p>
            <input type="text" id="filename" placeholder="Enter filename (e.g., seller-documents/filename.pdf)" size="50" />
            <button onclick="testFile()">Test File</button>
            <div id="result" style="margin-top: 10px; padding: 10px; background: #fff; border-radius: 4px;"></div>
            <script>
              function testFile() {
                const filename = document.getElementById('filename').value;
                const resultDiv = document.getElementById('result');
                if (!filename) {
                  resultDiv.innerHTML = 'Please enter a filename';
                  return;
                }
                const url = '/uploads/' + filename;
                fetch(url, { method: 'HEAD' })
                  .then(response => {
                    if (response.ok) {
                      resultDiv.innerHTML = '✅ File exists! <a href="' + url + '" target="_blank">Click to view</a>';
                    } else {
                      resultDiv.innerHTML = '❌ File not found (404)';
                    }
                  })
                  .catch(error => {
                    resultDiv.innerHTML = '❌ Error: ' + error.message;
                  });
              }
            </script>
          </div>
          
          <p><a href="/api/connected-clients">View connected clients details</a></p>
          <p><a href="/api/visitors">View visitor stats API</a></p>
        </body>
      </html>
    `);
  } catch (error) {
    res.send(`
      <html>
        <body>
          <h1>API Working ✅</h1>
          <p>Real-time connected clients: ${connectedClients.size}</p>
          <p>Socket.io connections: ${io.engine.clientsCount}</p>
          <p>Current Day: ${currentDay}</p>
          <p><em>Visitor stats unavailable</em></p>
        </body>
      </html>
    `);
  }
});

// ✅ Tune server timeouts to avoid premature platform timeouts (non-serverless hosts)
server.headersTimeout = 65000; // default 60s
server.requestTimeout = 60000;

// ✅ Listen
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📁 Uploads directory: ${path.join(__dirname, 'uploads')}`);
  console.log(`🔗 Test file URL: http://localhost:${PORT}/uploads/seller-documents/`);
});

export { io };
export default server;
