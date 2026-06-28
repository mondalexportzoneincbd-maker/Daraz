import userModel from "../models/userModel.js";

// Ensure the authenticated user has verified their email
// Works with either req.user (set by various auth middlewares) or req.userId
const requireVerified = async (req, res, next) => {
  try {
    // Prefer an already-attached user to avoid extra DB queries
    let user = req.user;

    if (!user && req.userId) {
      user = await userModel.findById(req.userId).select("isAccountVerified email");
    }

    // If neither user nor userId exist, treat as unauthorized
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
    }

    if (!user.isAccountVerified) {
      return res.status(403).json({
        success: false,
        emailVerified: false,
        message: "Please verify your email to continue",
      });
    }

    next();
  } catch (err) {
    console.error("requireVerified middleware error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export default requireVerified;
