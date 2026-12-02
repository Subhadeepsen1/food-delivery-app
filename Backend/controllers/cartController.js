import userModel from "../models/userModel.js";

// Add items to user cart
const addToCart = async (req, res) => {
    try {
        const { userId, itemId } = req.body;
        if (!itemId) {
            return res.status(400).json({ success: false, message: "Item ID is required" });
        }

        const userData = await userModel.findById(userId);
        if (!userData) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const cartData = userData.cartData || {};
        cartData[itemId] = (cartData[itemId] || 0) + 1;

        await userModel.findByIdAndUpdate(userId, { cartData });
        res.json({ success: true, message: "Added to cart", cartData });
    } catch (error) {
        console.error("Add to cart error:", error);
        res.status(500).json({ success: false, message: "Failed to update cart" });
    }
};

// Decrement item quantity from user cart
const removeFromCart = async (req, res) => {
    try {
        const { userId, itemId } = req.body;
        if (!itemId) {
            return res.status(400).json({ success: false, message: "Item ID is required" });
        }

        const userData = await userModel.findById(userId);
        if (!userData) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const cartData = userData.cartData || {};
        if (cartData[itemId] > 1) {
            cartData[itemId] -= 1;
        } else {
            delete cartData[itemId];
        }

        await userModel.findByIdAndUpdate(userId, { cartData });
        res.json({ success: true, message: "Removed from cart", cartData });
    } catch (error) {
        console.error("Remove from cart error:", error);
        res.status(500).json({ success: false, message: "Failed to update cart" });
    }
};

// Completely remove an item from user cart
const deleteFromCart = async (req, res) => {
    try {
        const { userId, itemId } = req.body;
        const userData = await userModel.findById(userId);
        if (!userData) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const cartData = userData.cartData || {};
        delete cartData[itemId];

        await userModel.findByIdAndUpdate(userId, { cartData });
        res.json({ success: true, message: "Item removed from cart", cartData });
    } catch (error) {
        console.error("Delete from cart error:", error);
        res.status(500).json({ success: false, message: "Failed to remove item" });
    }
};

// Clear user cart
const clearCart = async (req, res) => {
    try {
        await userModel.findByIdAndUpdate(req.body.userId, { cartData: {} });
        res.json({ success: true, message: "Cart cleared", cartData: {} });
    } catch (error) {
        console.error("Clear cart error:", error);
        res.status(500).json({ success: false, message: "Failed to clear cart" });
    }
};

// Fetch user cart data
const getCart = async (req, res) => {
    try {
        const userData = await userModel.findById(req.body.userId);
        if (!userData) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.json({ success: true, cartData: userData.cartData || {} });
    } catch (error) {
        console.error("Get cart error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch cart" });
    }
};

export { addToCart, removeFromCart, deleteFromCart, clearCart, getCart };
