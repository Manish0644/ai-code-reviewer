import { rateLimit } from "express-rate-limit";

export const apiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    keyGenerator: () => "global",
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Free demo usage limit reached. Please try again later."
    }
});