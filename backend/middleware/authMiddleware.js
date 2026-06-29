import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

export const verifyTempToken = async (req, res, next) => { // <-- async added
  try {
    let token = undefined;

    // Prefer explicit tokens over cookies to avoid stale cookie issues
    if (req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (!token && req.query.token) {
      token = req.query.token;
    }
    if (!token && req.headers['x-temp-token']) {
      token = req.headers['x-temp-token'];
    }
    if (!token && req.headers['token']) {
      token = req.headers['token'];
    }
    if (!token && req.body?.token) {
      token = req.body.token;
    }
    if (!token && req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: "Unauthorized: No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.purpose !== '2fa') {
      return res.status(401).json({ success: false, message: "Invalid token purpose" });
    }

    const user = await userModel.findById(decoded.id); // now valid
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (decoded.tokenVersion !== user.tokenVersion) {
      return res.status(401).json({ success: false, message: "Token invalidated" });
    }

    if (user.isBanned) {
      return res.status(403).json({ success: false, message: "Access denied: User is banned" });
    }

    req.user = user;                  // full user object
    req.userId = user._id.toString(); // explicit userId for controllers
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      console.info("Auth Middleware: temporary token expired");
    } else if (err.name === "JsonWebTokenError") {
      console.warn("Auth Middleware: invalid temporary token");
    } else {
      console.error("Auth Middleware Error:", err.message);
    }
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};
