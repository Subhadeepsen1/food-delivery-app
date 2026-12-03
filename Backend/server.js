import express from "express";
import cors from "cors";
import fs from "fs";
import "dotenv/config";
import { connectDB } from "./config/db.js";
import { seedDefaultMenuIfEmpty } from "./config/seedMenu.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import { serveStoredImageFallback } from "./controllers/foodController.js";

const app = express();
const port = process.env.PORT || 4000;

fs.mkdirSync("uploads", { recursive: true });

app.use(express.json());
app.use(
    cors({
        origin: true,
        credentials: true,
        allowedHeaders: ["Content-Type", "Authorization", "token"],
    })
);

connectDB().then(() => seedDefaultMenuIfEmpty());

app.use("/api/food", foodRouter);
app.use("/images", express.static("uploads"));
app.get("/images/:filename", serveStoredImageFallback);
app.use("/api/user", userRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);

app.get("/api/health", (req, res) => {
    res.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});

app.get("/", (req, res) => {
    res.send("API Working");
});

app.use((err, req, res, next) => {
    console.error("Unhandled server error:", err.message);
    res.status(err.status || 400).json({
        success: false,
        message: err.message || "Unexpected server error",
    });
});

app.listen(port, () => {
    console.log(`Server started on http://localhost:${port}`);
});
