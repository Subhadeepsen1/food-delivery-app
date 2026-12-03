import dns from "node:dns";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const sanitizeMongoUri = (rawUri) => {
    if (!rawUri) return "";
    return rawUri.trim().replace(/^['"]+|['"]+$/g, "");
};

const extractClusterHost = (uri) => {
    try {
        const normalized = uri.replace(/^mongodb(\+srv)?:\/\//, "https://");
        return new URL(normalized).hostname;
    } catch {
        return "unknown-host";
    }
};

export const connectDB = async () => {
    const mongoURI = sanitizeMongoUri(process.env.MONGODB_URI);
    if (!mongoURI) {
        throw new Error("MONGODB_URI is not defined in environment variables");
    }

    try {
        await mongoose.connect(mongoURI);
        console.log("DB Connected");
    } catch (error) {
        if (error.message?.includes("querySrv")) {
            try {
                dns.setServers(["8.8.8.8", "1.1.1.1"]);
                await mongoose.connect(mongoURI);
                console.log("DB Connected");
                return;
            } catch (retryError) {
                const host = extractClusterHost(mongoURI);
                console.error(
                    `DB Connection Error: Could not resolve MongoDB Atlas host "${host}" (${retryError.message}). ` +
                    "Verify that MONGODB_URI has no extra quotes/typos and that the Atlas cluster is active (not paused or deleted)."
                );
                process.exit(1);
            }
        }

        console.error("DB Connection Error:", error.message);
        process.exit(1);
    }
};
