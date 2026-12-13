import { buildFewShotPrompt, getStaticExamples } from "./fewShot.js";
import { retrieveExamples } from "../services/retrieval.service.js";

export async function buildPrompt(basePrompt, strategy = "zero-shot", code, language) {
    switch (strategy) {
        case "zero-shot":
            return {
                prompt: basePrompt,
                examplesUsed: 0,
                retrievedExamples: []
            };

        case "static-few-shot": {
            const examples = getStaticExamples();
            return {
                prompt: buildFewShotPrompt(basePrompt, examples),
                examplesUsed: examples.length,
                retrievedExamples: []
            };
        }

        case "dynamic-few-shot": {
            const examples = await retrieveExamples(code, language, 3);
            return {
                prompt: buildFewShotPrompt(basePrompt, examples),
                examplesUsed: examples.length,
                retrievedExamples: examples.map(example => ({
                    id: example.id,
                    language: example.language,
                    category: example.category,
                    similarity: example.similarity
                }))
            };
        }

        default:
            throw new Error(`Unsupported prompting strategy: ${strategy}`);
    }
}