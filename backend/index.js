import express from "express";
import helmet from "helmet";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import connectDB from "./src/config/db.js";
import router from "./src/routes/index.js";
import cors from "cors";
import { apiLimiter } from "./src/middlewares/rateLimiteMiddleware.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3005;

app.use(helmet({
    crossOriginResourcePolicy: {
        policy: "cross-origin"
    },
    crossOriginEmbedderPolicy: false
}));

app.use(cors({
    origin: process.env.CLIENT_URI,
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.use("/uploads", express.static(path.resolve("uploads")));

app.use("/api/V1", apiLimiter);
app.use("/api/V1", router);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Backend server is running!"
    }); 
});

// Local development only
if (!process.env.VERCEL) {
    connectDB().then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`http://localhost:${PORT}`);
        });
    }).catch((error) => {
        console.log("Database connection error:", error);
    });
}

export default app;