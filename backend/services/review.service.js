import { askAI } from "./gemini.service.js";
import { buildPrompt } from "../prompts/promptBuilder.js";
import {
    ReviewSchema, FixSchema,
    ValidationSchema, FastReviewSchema
} from "../schemas/review.schema.js";
import {
    REVIEW_PROMPT, FIX_PROMPT,
    VALIDATION_PROMPT, FAST_REVIEW_PROMPT
} from "../prompts/zeroShot.js";

async function reviewCode(code, language, prompt, metrics) {
    return askAI(prompt, { code, language }, ReviewSchema, metrics, "review");
}

async function fixCode(code, language, review, metrics) {
    return askAI(FIX_PROMPT, {
        originalCode: code,
        language,
        review
    }, FixSchema, metrics, "correction");
}

async function validateCode(originalCode, correctedCode, language, review, metrics) {
    return askAI(VALIDATION_PROMPT, {
        originalCode,
        correctedCode,
        language,
        review
    }, ValidationSchema, metrics, "validation");
}

async function fastReview(code, language, prompt, metrics) {
    return askAI(prompt, { code, language }, FastReviewSchema, metrics, "fast-review");
}

function calculateTokenUsage(metrics) {
    const sum = key => metrics.every(item => typeof item[key] === "number")
        ? metrics.reduce((total, item) => total + item[key], 0)
        : null;

    return {
        inputTokens: sum("inputTokens"),
        outputTokens: sum("outputTokens"),
        thinkingTokens: sum("thinkingTokens"),
        totalTokens: sum("totalTokens")
    };
}

export async function generateReview(code, language, mode, strategy = "zero-shot") {
    const startTime = Date.now();
    const metrics = [];
    let review, fix, validation;

    console.log("\n================================");
    console.log("New code review request");
    console.log("Language:", language);
    console.log("Mode:", mode);
    console.log("Strategy:", strategy);
    console.log("================================");

    const basePrompt = mode === "fast" ? FAST_REVIEW_PROMPT : REVIEW_PROMPT;
    const retrievalStartTime = Date.now();
    const { prompt, examplesUsed, retrievedExamples } =
        await buildPrompt(basePrompt, strategy, code, language);
    const promptPreparationTime = Date.now() - retrievalStartTime;

    console.log("Examples used:", examplesUsed);
    console.log("Prompt preparation time:", promptPreparationTime, "ms");

    if (mode === "fast") {
        console.log("Running Fast Review...");
        const result = await fastReview(code, language, prompt, metrics);
        review = result.review;
        fix = result.fix;
        validation = result.validation;
    } else {
        console.log("Step 1: Reviewing code...");
        review = await reviewCode(code, language, prompt, metrics);
        console.log("Step 2: Fixing code...");
        fix = await fixCode(code, language, review, metrics);
        console.log("Step 3: Validating code...");
        validation = await validateCode(code, fix.correctedCode, language, review, metrics);
    }

    const passedReview =
        validation.isCorrect &&
        validation.remainingIssues.length === 0 &&
        validation.introducedBugs.length === 0;

    const executionTime = Date.now() - startTime;
    const tokenUsage = calculateTokenUsage(metrics);
    const status = mode === "deep" && passedReview
        ? "AI_REVIEW_PASSED"
        : "NEEDS_MANUAL_REVIEW";

    console.log("Review completed");
    console.log("Mode:", mode);
    console.log("Strategy:", strategy);
    console.log("Token usage:", tokenUsage);
    console.log("Execution time:", executionTime, "ms");
    console.log("================================\n");

    return {
        success: true,
        mode,
        strategy,
        apiCalls: metrics.length,
        examplesUsed,
        retrievedExamples,
        promptPreparationTime: `${promptPreparationTime} ms`,
        tokenUsage,
        stageMetrics: metrics,
        status,
        executionTime: `${executionTime} ms`,
        review,
        fix,
        validation
    };
}