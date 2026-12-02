import foodModel from "../models/foodModel.js";
import fs from "fs";
import path from "path";

const MAX_INLINE_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB fallback storage for ephemeral hosting (e.g. Render)

const readImageAsBase64 = (file) => {
    if (!file || !file.path) return { imageData: "", imageContentType: "" };
    try {
        const stats = fs.statSync(file.path);
        if (stats.size > MAX_INLINE_IMAGE_BYTES) {
            return { imageData: "", imageContentType: "" };
        }
        const buffer = fs.readFileSync(file.path);
        return {
            imageData: buffer.toString("base64"),
            imageContentType: file.mimetype || "image/png",
        };
    } catch (error) {
        console.error("Error reading uploaded image for fallback storage:", error);
        return { imageData: "", imageContentType: "" };
    }
};

// Add food item
const addFood = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: "Food image is required" });
    }

    const name = (req.body.name || "").trim();
    const description = (req.body.description || "").trim();
    const category = (req.body.category || "").trim();
    const price = Number(req.body.price);

    if (!name || !description || !category || Number.isNaN(price) || price <= 0) {
        fs.unlink(req.file.path, () => {});
        return res.status(400).json({
            success: false,
            message: "Valid name, description, category, and positive price are required",
        });
    }

    const { imageData, imageContentType } = readImageAsBase64(req.file);

    const food = new foodModel({
        name,
        description,
        price,
        category,
        image: req.file.filename,
        imageData,
        imageContentType,
    });

    try {
        await food.save();
        const foodObj = food.toObject();
        delete foodObj.imageData;
        res.json({ success: true, message: "Food added", data: foodObj });
    } catch (error) {
        console.error("Add food error:", error);
        res.status(500).json({ success: false, message: "Failed to add food item" });
    }
};

// List all food items
const listFood = async (req, res) => {
    try {
        const foods = await foodModel.find({}).select("-imageData");
        res.json({ success: true, data: foods });
    } catch (error) {
        console.error("List food error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch food list" });
    }
};

// Update food item
const updateFood = async (req, res) => {
    try {
        const id = req.body.id || req.params.id;
        if (!id) {
            if (req.file) fs.unlink(req.file.path, () => {});
            return res.status(400).json({ success: false, message: "Food ID is required" });
        }

        const existingFood = await foodModel.findById(id);
        if (!existingFood) {
            if (req.file) fs.unlink(req.file.path, () => {});
            return res.status(404).json({ success: false, message: "Food item not found" });
        }

        const name = req.body.name !== undefined ? String(req.body.name).trim() : existingFood.name;
        const description =
            req.body.description !== undefined ? String(req.body.description).trim() : existingFood.description;
        const category =
            req.body.category !== undefined ? String(req.body.category).trim() : existingFood.category;
        const price = req.body.price !== undefined ? Number(req.body.price) : existingFood.price;

        if (!name || !description || !category || Number.isNaN(price) || price <= 0) {
            if (req.file) fs.unlink(req.file.path, () => {});
            return res.status(400).json({
                success: false,
                message: "Valid name, description, category, and positive price are required",
            });
        }

        existingFood.name = name;
        existingFood.description = description;
        existingFood.category = category;
        existingFood.price = price;

        if (req.file) {
            if (existingFood.image) {
                fs.unlink(path.join("uploads", existingFood.image), () => {});
            }
            const { imageData, imageContentType } = readImageAsBase64(req.file);
            existingFood.image = req.file.filename;
            existingFood.imageData = imageData;
            existingFood.imageContentType = imageContentType;
        }

        await existingFood.save();
        const updatedObj = existingFood.toObject();
        delete updatedObj.imageData;
        res.json({ success: true, message: "Food updated", data: updatedObj });
    } catch (error) {
        console.error("Update food error:", error);
        res.status(500).json({ success: false, message: "Failed to update food item" });
    }
};

// Remove food item
const removeFood = async (req, res) => {
    try {
        const food = await foodModel.findById(req.body.id);
        if (!food) {
            return res.status(404).json({ success: false, message: "Food item not found" });
        }

        if (food.image) {
            fs.unlink(path.join("uploads", food.image), (err) => {
                if (err && err.code !== "ENOENT") {
                    console.error("Error removing image file:", err);
                }
            });
        }

        await foodModel.findByIdAndDelete(req.body.id);
        res.json({ success: true, message: "Food removed" });
    } catch (error) {
        console.error("Remove food error:", error);
        res.status(500).json({ success: false, message: "Failed to remove food item" });
    }
};

// Fallback image handler if file is missing from ephemeral disk (e.g. after Render restart)
const serveStoredImageFallback = async (req, res, next) => {
    try {
        const filename = path.basename(req.params.filename || "");
        if (!filename) return next();

        const food = await foodModel.findOne({ image: filename }).select("imageData imageContentType");
        if (!food || !food.imageData) {
            return res.status(404).json({ success: false, message: "Image not found" });
        }

        const imgBuffer = Buffer.from(food.imageData, "base64");
        res.set("Content-Type", food.imageContentType || "image/png");
        res.set("Cache-Control", "public, max-age=86400");
        return res.send(imgBuffer);
    } catch (error) {
        console.error("Fallback image error:", error);
        return res.status(500).end();
    }
};

export { addFood, listFood, updateFood, removeFood, serveStoredImageFallback };
