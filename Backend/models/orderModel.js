import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    items: { type: Array, required: true },
    subtotal: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 2 },
    discount: { type: Number, default: 0 },
    promoCode: { type: String, default: "" },
    amount: { type: Number, required: true },
    address: { type: Object, required: true },
    status: { type: String, default: "Food Processing" },
    date: { type: Date, default: Date.now },
    payment: { type: Boolean, default: false },
    paymentMethod: { type: String, enum: ["stripe", "cod"], default: "stripe" },
});

const orderModel = mongoose.models.order || mongoose.model("order", orderSchema);
export default orderModel;
