export function validateReviewRequest(req, res, next) {
    const {
        code,
        language,
        mode = "deep",
        strategy = "zero-shot"
    } = req.body ?? {};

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

    if (!["zero-shot", "static-few-shot", "dynamic-few-shot"].includes(strategy)) {
        return res.status(400).json({
            success: false,
            message: "Strategy must be zero-shot, static-few-shot or dynamic-few-shot"
        });
    }

    req.reviewInput = { code, language, mode, strategy };
    next();
}