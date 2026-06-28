import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';

const adminAuth = async (req, res, next) => {
    try {
        // Prefer explicit Authorization header so admin sessions are not overridden
        // by a user-auth cookie from another app running in the same browser.
        let token;

        if (req.headers.authorization?.startsWith("Bearer ")) {
            token = req.headers.authorization.split(" ")[1];
        } else {
            token = req.cookies?.token;
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Token missing"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admins only"
            });
        }

        // Support env-based admin tokens that may contain { role, email }
        // without a database user id.
        if (!decoded.id) {
            if (decoded.email && decoded.email === process.env.ADMIN_EMAIL) {
                req.user = { role: "admin", email: decoded.email, adminLevel: "super_admin" };
                req.userId = null;
                return next();
            }

            return res.status(403).json({
                success: false,
                message: "Admin identity missing"
            });
        }

        const admin = await userModel.findById(decoded.id);

        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin not found"
            });
        }

        if (!admin.adminLevel) {
            admin.adminLevel = "sub_admin";
            await admin.save();
        }

        req.user = admin;
        req.userId = admin._id;

        next();

    } catch (error) {
        console.error("Admin auth error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid token"
        });
    }
};

export default adminAuth;