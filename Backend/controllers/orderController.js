import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import foodModel from "../models/foodModel.js";
import Stripe from "stripe";

const VALID_ORDER_STATUSES = ["Food Processing", "Out for delivery", "Delivered", "Cancelled"];

const PROMO_CODES = {
    FIRE10: { type: "percent", value: 10 },
    WELCOME20: { type: "percent", value: 20 },
    FREEDEL: { type: "free_delivery", value: 2 },
};

const getStripeClient = () => {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) return null;
    return new Stripe(key);
};

const getFrontendUrl = (req) => {
    if (process.env.FRONTEND_URL) {
        return process.env.FRONTEND_URL.replace(/\/+$/, "");
    }
    if (req.headers.origin) {
        return req.headers.origin.replace(/\/+$/, "");
    }
    return "https://food-delivery-app-eta-liart.vercel.app";
};

// Calculate authoritative order totals from DB food prices and promo codes
const calculateOrderSummary = async (clientItems, rawPromoCode) => {
    if (!Array.isArray(clientItems) || clientItems.length === 0) {
        return { error: "Your cart is empty" };
    }

    const itemIds = clientItems.map((i) => i._id).filter(Boolean);
    const dbFoods = await foodModel.find({ _id: { $in: itemIds } }).select("name price image category");
    const foodMap = new Map(dbFoods.map((f) => [String(f._id), f]));

    const verifiedItems = [];
    let subtotal = 0;

    for (const item of clientItems) {
        const quantity = Math.floor(Number(item.quantity));
        if (!quantity || quantity <= 0) continue;

        const dbFood = foodMap.get(String(item._id));
        if (!dbFood) {
            return { error: `Menu item "${item.name || item._id}" is no longer available` };
        }

        verifiedItems.push({
            _id: dbFood._id,
            name: dbFood.name,
            price: dbFood.price,
            image: dbFood.image,
            category: dbFood.category,
            quantity,
        });
        subtotal += dbFood.price * quantity;
    }

    if (verifiedItems.length === 0) {
        return { error: "No valid items in order" };
    }

    let deliveryFee = 2;
    let discount = 0;
    const normalizedPromo = (rawPromoCode || "").trim().toUpperCase();
    let appliedPromo = "";

    if (normalizedPromo && PROMO_CODES[normalizedPromo]) {
        const promo = PROMO_CODES[normalizedPromo];
        appliedPromo = normalizedPromo;
        if (promo.type === "percent") {
            discount = Number(((subtotal * promo.value) / 100).toFixed(2));
        } else if (promo.type === "free_delivery") {
            deliveryFee = 0;
        }
    }

    const amount = Number(Math.max(1, subtotal - discount + deliveryFee).toFixed(2));

    return {
        verifiedItems,
        subtotal: Number(subtotal.toFixed(2)),
        deliveryFee,
        discount,
        promoCode: appliedPromo,
        amount,
    };
};

// Place a new order (Stripe or Cash on Delivery)
const placeOrder = async (req, res) => {
    try {
        const { userId, items, address, promoCode, paymentMethod = "stripe" } = req.body;

        if (!address || !address.firstName || !address.street || !address.city || !address.phone) {
            return res.status(400).json({ success: false, message: "Complete delivery address is required" });
        }

        const summary = await calculateOrderSummary(items, promoCode);
        if (summary.error) {
            return res.status(400).json({ success: false, message: summary.error });
        }

        if (paymentMethod === "cod") {
            const newOrder = await new orderModel({
                userId,
                items: summary.verifiedItems,
                subtotal: summary.subtotal,
                deliveryFee: summary.deliveryFee,
                discount: summary.discount,
                promoCode: summary.promoCode,
                amount: summary.amount,
                address,
                payment: false,
                paymentMethod: "cod",
            }).save();

            await userModel.findByIdAndUpdate(userId, { cartData: {} });
            return res.json({ success: true, cod: true, orderId: newOrder._id });
        }

        const stripe = getStripeClient();
        if (!stripe) {
            return res.status(400).json({
                success: false,
                message: "Online card payment is currently unavailable. Please select Cash on Delivery.",
            });
        }

        const newOrder = await new orderModel({
            userId,
            items: summary.verifiedItems,
            subtotal: summary.subtotal,
            deliveryFee: summary.deliveryFee,
            discount: summary.discount,
            promoCode: summary.promoCode,
            amount: summary.amount,
            address,
            payment: false,
            paymentMethod: "stripe",
        }).save();

        const discountRatio =
            summary.discount > 0 && summary.subtotal > 0
                ? (summary.subtotal - summary.discount) / summary.subtotal
                : 1;

        const line_items = summary.verifiedItems.map((item) => ({
            price_data: {
                currency: "inr",
                product_data: {
                    name: item.name,
                },
                unit_amount: Math.max(100, Math.round(item.price * discountRatio * 100)),
            },
            quantity: item.quantity,
        }));

        if (summary.deliveryFee > 0) {
            line_items.push({
                price_data: {
                    currency: "inr",
                    product_data: {
                        name: "Delivery Charges",
                    },
                    unit_amount: Math.round(summary.deliveryFee * 100),
                },
                quantity: 1,
            });
        }

        const frontend_url = getFrontendUrl(req);
        const session = await stripe.checkout.sessions.create({
            line_items,
            mode: "payment",
            success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`,
        });

        res.json({ success: true, session_url: session.url });
    } catch (error) {
        console.error("Error placing order:", error.message);
        res.status(500).json({ success: false, message: "Failed to place order" });
    }
};

// Verify the order after Stripe redirect
const verifyOrder = async (req, res) => {
    const { orderId, success } = req.body;
    if (!orderId) {
        return res.status(400).json({ success: false, message: "Order ID is required" });
    }

    try {
        const order = await orderModel.findById(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        if (success === "true" || success === true) {
            await orderModel.findByIdAndUpdate(orderId, { payment: true });
            await userModel.findByIdAndUpdate(order.userId, { cartData: {} });
            return res.json({ success: true, message: "Payment verified successfully" });
        }

        if (!order.payment && order.paymentMethod === "stripe") {
            await orderModel.findByIdAndDelete(orderId);
        }
        return res.json({ success: false, message: "Payment cancelled or failed" });
    } catch (error) {
        console.error("Error verifying order:", error.message);
        res.status(500).json({ success: false, message: "Failed to verify order" });
    }
};

// Validate promo code preview
const validatePromoCode = async (req, res) => {
    const code = (req.body.code || "").trim().toUpperCase();
    const promo = PROMO_CODES[code];
    if (!promo) {
        return res.json({ success: false, message: "Invalid promo code. Try FIRE10, WELCOME20, or FREEDEL." });
    }
    return res.json({ success: true, code, promo });
};

// Retrieve user orders (newest first)
const userOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({ userId: req.body.userId }).sort({ date: -1 });
        res.json({ success: true, data: orders });
    } catch (error) {
        console.error("Error fetching user orders:", error.message);
        res.status(500).json({ success: false, message: "Failed to fetch orders" });
    }
};

// List all orders for admin (newest first)
const listOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({}).sort({ date: -1 });
        res.json({ success: true, data: orders });
    } catch (error) {
        console.error("Error listing orders:", error.message);
        res.status(500).json({ success: false, message: "Failed to list orders" });
    }
};

// Update the status of an order
const updateStatus = async (req, res) => {
    const { orderId, status } = req.body;
    if (!orderId || !VALID_ORDER_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: "Valid order ID and status are required" });
    }

    try {
        const updated = await orderModel.findByIdAndUpdate(orderId, { status }, { new: true });
        if (!updated) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        res.json({ success: true, message: "Order status updated", data: updated });
    } catch (error) {
        console.error("Error updating order status:", error.message);
        res.status(500).json({ success: false, message: "Failed to update order status" });
    }
};

export { placeOrder, verifyOrder, validatePromoCode, userOrders, listOrders, updateStatus };
