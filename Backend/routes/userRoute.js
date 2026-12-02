import express from "express";
import {
    loginUser,
    registerUser,
    getUserProfile,
    getAdminStatus,
    loginAdmin,
    registerAdmin,
} from "../controllers/userController.js";
import authMiddleware from "../middleware/auth.js";

const userRouter = express.Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.get("/profile", authMiddleware, getUserProfile);

userRouter.get("/admin/status", getAdminStatus);
userRouter.post("/admin/login", loginAdmin);
userRouter.post("/admin/register", registerAdmin);

export default userRouter;
