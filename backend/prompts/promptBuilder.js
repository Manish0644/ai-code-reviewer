import { buildFewShotPrompt } from "./fewShot.js";

export function buildPrompt(basePrompt, strategy = "zero-shot") {
    switch (strategy) {
        case "zero-shot":
            return basePrompt;
        case "static-few-shot":
            return buildFewShotPrompt(basePrompt);
        default:
            throw new Error(`Unsupported prompting strategy: ${strategy}`);
    }
}