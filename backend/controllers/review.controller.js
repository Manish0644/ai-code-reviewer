import { generateReview } from "../services/review.service.js";
import { testGeminiConnection } from "../services/gemini.service.js";

export function healthCheck(req, res) {
    return res.status(200).json({
        success: true,
        message: "AI Code Reviewer is running",
        modes: ["fast", "deep"],
        strategies: ["zero-shot", "static-few-shot", "dynamic-few-shot"]
    });
}

export async function testConnection(req, res) {
    try {
        const response = await testGeminiConnection();
        return res.json({ success: true, response });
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
        const { code, language, mode, strategy } = req.reviewInput;
        const result = await generateReview(code, language, mode, strategy);
        return res.status(200).json(result);
    } catch (error) {
        const status = Number(error.status);
        console.error("Review failed:", error.status || error.name);

        if (status === 429) {
            return res.status(429).json({
                success: false,
                message: "Gemini API rate limit or quota exceeded"
            });
        }

        if ([500, 502, 503, 504].includes(status)) {
            return res.status(503).json({
                success: false,
                message: "Gemini is temporarily unavailable. Please try again later."
            });
        }

        return res.status(502).json({
            success: false,
            message: "Code review failed"
        });
    }
}