import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import { unbanIfExpired } from '../services/moderationService.js';

// authMiddleware.js - Enhanced version
const userAuth = async (req, res, next) => {
  try {
    let token;

    // Check multiple sources for token
    if (req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    } else if (req.query.token) {
      token = req.query.token;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: "Unauthorized: No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.purpose && decoded.purpose !== 'auth') {
      return res.status(401).json({ success: false, message: "Invalid token purpose" });
    }

    if (decoded.role === 'admin' && !decoded.id) {
      req.user = { role: 'admin', email: decoded.email };
      req.userId = null;
      return next();
    }


    const user = await userModel.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Check if token version matches (for logout from other devices)
    if (decoded.tokenVersion !== (user.tokenVersion || 0)) {
      return res.status(401).json({ success: false, message: "Token invalidated" });
    }
    const sessions = Array.isArray(user.sessions) ? user.sessions : [];
    const hasSession = sessions.some((session) => session?.token === token);
    if (!hasSession) {
      return res.status(401).json({ success: false, message: "Session expired. Please log in again." });
    }

    await userModel.updateOne(
      { _id: user._id, "sessions.token": token },
      { $set: { "sessions.$.lastUsedAt": new Date() } }
    );


    await unbanIfExpired(user, { source: 'system', reason: 'Temporary ban expired during auth check' });

    if (user.isBanned) {
      return res.status(403).json({
        success: false,
        message: "Access denied: account suspended",
        isBanned: true,
        reason: user.banReason || 'Account suspended by administrator',
        banType: user.banType || 'permanent',
        banExpiresAt: user.banExpiresAt || null,
      });
    }

    req.user = user;
    req.userId = user._id.toString();
    next();
  } catch (err) {
    

    // Different error messages based on error type
    if (err.name === "TokenExpiredError") {
      console.info("Auth Middleware: token expired");
      return res.status(401).json({ success: false, message: "Token expired" });
    } else if (err.name === "JsonWebTokenError") {
      console.warn("Auth Middleware: invalid token");
      return res.status(401).json({ success: false, message: "Invalid token" });
    } else {
      console.error("Auth Middleware Error:", err.message);
      return res.status(401).json({ success: false, message: "Authentication failed" });
    }
  }
};

export default userAuth;