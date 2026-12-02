import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

const extractToken = (req) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
        return authHeader.split(" ")[1];
    }
    if (req.headers.token) {
        return req.headers.token;
    }
    return null;
};

const authMiddleware = async (req, res, next) => {
    const token = extractToken(req);

    if (!token) {
        return res.status(401).json({ success: false, message: "Not Authorized! Login Again" });
    }

    try {
        const token_decode = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = token_decode.id;
        if (req.body && typeof req.body === "object") {
            req.body.userId = token_decode.id;
        }
        next();
    } catch (error) {
        return res.status(403).json({ success: false, message: "Invalid or expired token" });
    }
};

const adminAuth = async (req, res, next) => {
    const token = extractToken(req);

    if (!token) {
        return res.status(401).json({ success: false, message: "Admin authorization required" });
    }

    try {
        const token_decode = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(token_decode.id).select("-password");
        if (!user || user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Forbidden: Admin access required" });
        }
        req.userId = token_decode.id;
        req.adminUser = user;
        next();
    } catch (error) {
        return res.status(403).json({ success: false, message: "Invalid or expired admin token" });
    }
};

export { authMiddleware, adminAuth };
export default authMiddleware;
