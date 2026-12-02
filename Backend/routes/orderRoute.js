import express from "express";
import { authMiddleware, adminAuth } from "../middleware/auth.js";
import {
    placeOrder,
    verifyOrder,
    validatePromoCode,
    userOrders,
    listOrders,
    updateStatus,
} from "../controllers/orderController.js";

const orderRouter = express.Router();

orderRouter.post("/place", authMiddleware, placeOrder);
orderRouter.post("/verify", verifyOrder);
orderRouter.post("/promo", validatePromoCode);
orderRouter.post("/userorders", authMiddleware, userOrders);
orderRouter.get("/list", adminAuth, listOrders);
orderRouter.post("/status", adminAuth, updateStatus);

export default orderRouter;
