import express from "express";
import fs from "fs";
import multer from "multer";
import { addFood, listFood, updateFood, removeFood } from "../controllers/foodController.js";
import { adminAuth } from "../middleware/auth.js";

const foodRouter = express.Router();

fs.mkdirSync("uploads", { recursive: true });

const storage = multer.diskStorage({
    destination: "uploads",
    filename: (req, file, cb) => {
        const sanitized = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
        cb(null, `${Date.now()}_${sanitized}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype && file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"));
        }
    },
});

foodRouter.post("/add", adminAuth, upload.single("image"), addFood);
foodRouter.get("/list", listFood);
foodRouter.post("/update", adminAuth, upload.single("image"), updateFood);
foodRouter.post("/remove", adminAuth, removeFood);

export default foodRouter;
