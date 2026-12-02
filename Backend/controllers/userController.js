import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

const createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const sanitizeUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role || "user",
});

// Login user
const loginUser = async (req, res) => {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!email || !password) {
        return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: "User doesn't exist" });
        }
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.json({ success: false, message: "Invalid credentials" });
        }
        const token = createToken(user._id);
        res.json({ success: true, token, user: sanitizeUser(user) });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ success: false, message: "Failed to sign in" });
    }
};

// Register user
const registerUser = async (req, res) => {
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: "Name, email, and password are required" });
    }

    try {
        const exists = await userModel.findOne({ email });
        if (exists) {
            return res.json({ success: false, message: "User already exists" });
        }
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }
        if (password.length < 8) {
            return res.json({ success: false, message: "Password must be at least 8 characters long" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new userModel({
            name,
            email,
            password: hashedPassword,
            role: "user",
        });

        const user = await newUser.save();
        const token = createToken(user._id);
        res.json({ success: true, token, user: sanitizeUser(user) });
    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ success: false, message: "Failed to create account" });
    }
};

// Get authenticated user profile
const getUserProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId).select("-password");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.json({ success: true, user: sanitizeUser(user) });
    } catch (error) {
        console.error("Profile error:", error);
        res.status(500).json({ success: false, message: "Failed to load profile" });
    }
};

// Check if admin account exists and whether an access code is required
const getAdminStatus = async (req, res) => {
    try {
        const adminCount = await userModel.countDocuments({ role: "admin" });
        res.json({
            success: true,
            hasAdmin: adminCount > 0,
            requiresAccessCode: Boolean(process.env.ADMIN_ACCESS_CODE),
        });
    } catch (error) {
        console.error("Admin status error:", error);
        res.status(500).json({ success: false, message: "Failed to check admin status" });
    }
};

// Admin login
const loginAdmin = async (req, res) => {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!email || !password) {
        return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: "Admin account not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.json({ success: false, message: "Invalid credentials" });
        }

        if (user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "This account does not have admin privileges",
            });
        }

        const token = createToken(user._id);
        res.json({ success: true, token, user: sanitizeUser(user) });
    } catch (error) {
        console.error("Admin login error:", error);
        res.status(500).json({ success: false, message: "Failed to sign in" });
    }
};

// Admin registration (initial setup when no admin exists, or with ADMIN_ACCESS_CODE)
const registerAdmin = async (req, res) => {
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";
    const accessCode = req.body.accessCode || "";

    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: "Name, email, and password are required" });
    }
    if (!validator.isEmail(email)) {
        return res.json({ success: false, message: "Please enter a valid email" });
    }
    if (password.length < 8) {
        return res.json({ success: false, message: "Password must be at least 8 characters long" });
    }

    try {
        const configuredAccessCode = process.env.ADMIN_ACCESS_CODE;
        const adminCount = await userModel.countDocuments({ role: "admin" });

        if (configuredAccessCode) {
            if (accessCode !== configuredAccessCode) {
                return res.status(403).json({ success: false, message: "Invalid admin access code" });
            }
        } else if (adminCount > 0) {
            return res.status(403).json({
                success: false,
                message: "An admin account already exists. Please sign in with your admin credentials.",
            });
        }

        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.json({ success: false, message: "An account with this email already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const adminUser = await new userModel({
            name,
            email,
            password: hashedPassword,
            role: "admin",
        }).save();

        const token = createToken(adminUser._id);
        res.json({ success: true, token, user: sanitizeUser(adminUser) });
    } catch (error) {
        console.error("Admin register error:", error);
        res.status(500).json({ success: false, message: "Failed to create admin account" });
    }
};

export { loginUser, registerUser, getUserProfile, getAdminStatus, loginAdmin, registerAdmin };
