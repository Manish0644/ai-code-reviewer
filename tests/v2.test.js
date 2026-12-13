import test from "node:test";
import assert from "node:assert/strict";
import { withRetry } from "../backend/services/retry.service.js";
import { scoreIssues } from "../backend/services/evaluation.service.js";
import { cosineSimilarity } from "../backend/utils/cosineSimilarity.js";
import { ReviewSchema } from "../backend/schemas/review.schema.js";

test("Cosine similarity for parallel vectors", () => {
    assert.ok(Math.abs(cosineSimilarity([1, 2], [2, 4]) - 1) < 0.000001);
});

test("Temporary 503 error is retried", async () => {
    let calls = 0;
    const result = await withRetry(async () => {
        calls++;
        if (calls === 1) {
            throw Object.assign(new Error("Unavailable"), { status: 503 });
        }
        return "success";
    }, async () => {});
    assert.equal(result.value, "success");
    assert.equal(result.attempts, 2);
});

test("Quota error is not retried", async () => {
    let calls = 0;
    await assert.rejects(() => withRetry(async () => {
        calls++;
        throw Object.assign(new Error("Quota exceeded"), { status: 429 });
    }, async () => {}));
    assert.equal(calls, 1);
});

test("Retry attempts are bounded", async () => {
    let calls = 0;
    await assert.rejects(() => withRetry(async () => {
        calls++;
        throw Object.assign(new Error("Unavailable"), { status: 503 });
    }, async () => {}));
    assert.equal(calls, 2);
});

test("Evaluation detects true and unmatched findings", () => {
    const expected = [{ patterns: ["empty array"] }];
    const predicted = [
        { description: "Fails on empty array", suggestion: "Validate input" },
        { description: "Unrelated finding", suggestion: "Change formatting" }
    ];
    const result = scoreIssues(expected, predicted);
    assert.equal(result.tp, 1);
    assert.equal(result.fp, 1);
    assert.equal(result.fn, 0);
    assert.equal(result.precision, 0.5);
    assert.equal(result.recall, 1);
});

test("Evaluation does not count the same prediction twice", () => {
    const result = scoreIssues(
        [{ patterns: ["bug"] }, { patterns: ["bug"] }],
        [{ description: "bug", suggestion: "fix" }]
    );
    assert.equal(result.tp, 1);
    assert.equal(result.fn, 1);
});

test("Invalid review score is rejected", () => {
    const result = ReviewSchema.safeParse({
        summary: "Test",
        score: 150,
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        issues: []
    });
    assert.equal(result.success, false);
});