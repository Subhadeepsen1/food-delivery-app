import express from "express";
import { addToCart, removeFromCart, deleteFromCart, clearCart, getCart } from "../controllers/cartController.js";
import authMiddleware from "../middleware/auth.js";

const cartRouter = express.Router();

cartRouter.post("/add", authMiddleware, addToCart);
cartRouter.post("/remove", authMiddleware, removeFromCart);
cartRouter.post("/delete", authMiddleware, deleteFromCart);
cartRouter.post("/clear", authMiddleware, clearCart);
cartRouter.post("/get", authMiddleware, getCart);

export default cartRouter;
