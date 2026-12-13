import "dotenv/config";
import express from "express";
import { fileURLToPath } from "node:url";
import { MODEL } from "./backend/services/gemini.service.js";
import { apiLimiter } from "./backend/middleware/rateLimiter.js";
import { validateReviewRequest } from "./backend/middleware/validation.js";
import { healthCheck, testConnection, reviewController } from "./backend/controllers/review.controller.js";
import { followupController } from "./backend/controllers/followup.controller.js";

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === "production";

app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));

// API routes
app.get("/api/health", healthCheck);

if (!isProduction) {
    app.get("/api/test", apiLimiter, testConnection);
}

app.post("/api/review", apiLimiter, validateReviewRequest, reviewController);
app.post("/api/followup", apiLimiter, followupController);

app.use("/api", (req, res) => {
    return res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

// Serve React build
const frontendPath = fileURLToPath(new URL("./frontend/dist/", import.meta.url));
app.use(express.static(frontendPath));

app.get("/", (req, res) => {
    res.json({
        message: "AI Code Reviewer backend is running",
        info: "Build the React frontend to view the website."
    });
});

// Global error handler
app.use((error, req, res, next) => {
    console.error("Server error:", error.name);
    if (res.headersSent) return next(error);
    if (error.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            message: "Request body is too large"
        });
    }
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request"
        });
    }
    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

app.listen(PORT, isProduction ? "0.0.0.0" : "127.0.0.1", () => {
    console.log(`Server running on port ${PORT}`);
    console.log("Gemini model:", MODEL);
    console.log("Available modes: FAST and DEEP");
    console.log("Environment:", isProduction ? "Production" : "Development");
});