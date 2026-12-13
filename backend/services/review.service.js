import { askAI } from "./gemini.service.js";
import { buildPrompt } from "../prompts/promptBuilder.js";
import {
    ReviewSchema,
    FixSchema,
    ValidationSchema,
    FastReviewSchema
} from "../schemas/review.schema.js";
import {
    REVIEW_PROMPT,
    FIX_PROMPT,
    VALIDATION_PROMPT,
    FAST_REVIEW_PROMPT
} from "../prompts/zeroShot.js";

async function reviewCode(code, language, strategy) {
    const prompt = buildPrompt(REVIEW_PROMPT, strategy);
    return askAI(prompt, { code, language }, ReviewSchema);
}

async function fixCode(code, language, review) {
    return askAI(FIX_PROMPT, {
        originalCode: code,
        language,
        review
    }, FixSchema);
}

async function validateCode(originalCode, correctedCode, language, review) {
    return askAI(VALIDATION_PROMPT, {
        originalCode,
        correctedCode,
        language,
        review
    }, ValidationSchema);
}

async function fastReview(code, language, strategy) {
    const prompt = buildPrompt(FAST_REVIEW_PROMPT, strategy);
    return askAI(prompt, { code, language }, FastReviewSchema);
}

export async function generateReview(code, language, mode, strategy = "zero-shot") {
    const startTime = Date.now();
    let review, fix, validation;

    console.log("\n================================");
    console.log("New code review request");
    console.log("Language:", language);
    console.log("Mode:", mode);
    console.log("Strategy:", strategy);
    console.log("================================");

    if (mode === "fast") {
        console.log("Running Fast Review...");
        const result = await fastReview(code, language, strategy);
        review = result.review;
        fix = result.fix;
        validation = result.validation;
    } else {
        console.log("Step 1: Reviewing code...");
        review = await reviewCode(code, language, strategy);

        console.log("Step 2: Fixing code...");
        fix = await fixCode(code, language, review);

        console.log("Step 3: Validating code...");
        validation = await validateCode(code, fix.correctedCode, language, review);
    }

    const passedReview =
        validation.isCorrect &&
        validation.remainingIssues.length === 0 &&
        validation.introducedBugs.length === 0;

    const executionTime = Date.now() - startTime;
    const status = mode === "deep" && passedReview
        ? "AI_REVIEW_PASSED"
        : "NEEDS_MANUAL_REVIEW";

    console.log("Review completed");
    console.log("Mode:", mode);
    console.log("Strategy:", strategy);
    console.log("Execution time:", executionTime, "ms");
    console.log("================================\n");

    return {
        success: true,
        mode,
        strategy,
        apiCalls: mode === "fast" ? 1 : 3,
        status,
        executionTime: `${executionTime} ms`,
        review,
        fix,
        validation
    };
}