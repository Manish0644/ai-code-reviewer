export function validateReviewRequest(req, res, next) {
    const { code, language, mode = "deep" } = req.body ?? {};

    if (
        typeof code !== "string" ||
        !code.trim() ||
        code.length > 20000 ||
        typeof language !== "string" ||
        !language.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Valid code and language are required"
        });
    }

    if (!["fast", "deep"].includes(mode)) {
        return res.status(400).json({
            success: false,
            message: "Mode must be fast or deep"
        });
    }

    req.reviewInput = { code, language, mode };
    next();
}