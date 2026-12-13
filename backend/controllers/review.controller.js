import { generateReview } from "../services/review.service.js";
import { testGeminiConnection } from "../services/gemini.service.js";

export function healthCheck(req, res) {
    return res.status(200).json({
        success: true,
        message: "AI Code Reviewer is running",
        modes: ["fast", "deep"]
    });
}

export async function testConnection(req, res) {
    try {
        const response = await testGeminiConnection();
        return res.json({
            success: true,
            response
        });
    } catch (error) {
        console.error("Gemini connection failed:", error.status || error.name);
        return res.status(502).json({
            success: false,
            message: "Gemini connection failed"
        });
    }
}

export async function reviewController(req, res) {
    try {
        const { code, language, mode } = req.reviewInput;
        const result = await generateReview(code, language, mode);
        return res.status(200).json(result);
    } catch (error) {
        console.error("Review failed:", error.status || error.name);
        const isRateLimit = Number(error.status) === 429;
        return res.status(isRateLimit ? 429 : 502).json({
            success: false,
            message: isRateLimit
                ? "Gemini API rate limit or quota exceeded"
                : "Code review failed"
        });
    }
}