import { z } from "zod";

export const ReviewSchema = z.object({
    summary: z.string(),
    score: z.number().min(0).max(100),
    timeComplexity: z.string(),
    spaceComplexity: z.string(),
    issues: z.array(z.object({
        type: z.enum(["BUG", "SECURITY", "PERFORMANCE", "READABILITY"]),
        severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
        description: z.string(),
        suggestion: z.string()
    }))
});

export const FixSchema = z.object({
    correctedCode: z.string(),
    changes: z.array(z.string()),
    explanation: z.string()
});

export const ValidationSchema = z.object({
    isCorrect: z.boolean(),
    remainingIssues: z.array(z.string()),
    introducedBugs: z.array(z.string()),
    explanation: z.string()
});

export const FastReviewSchema = z.object({
    review: ReviewSchema,
    fix: FixSchema,
    validation: ValidationSchema
});