import "dotenv/config";
import { rateLimit } from "express-rate-limit";

const isProduction = process.env.NODE_ENV === "production";

export const apiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: isProduction ? 5 : 30,
    keyGenerator: () => "global",
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Free demo usage limit reached. Please try again later."
    }
});