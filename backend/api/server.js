
import app from "../index.js";
import connectDB from "../src/config/db.js";

let dbPromise;

export default async function handler(req, res) {
    try {
        if (!dbPromise) {
            dbPromise = connectDB().catch((error) => {
                dbPromise = null;
                throw error;
            });
        }

        await dbPromise;

        return app(req, res);

    } catch (error) {
        console.error("Vercel Function Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error",
            error: process.env.NODE_ENV === "development"
                ? error.message
                : undefined
        });
    }
}
