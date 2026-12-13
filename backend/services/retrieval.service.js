import { readFileSync } from "node:fs";
import { generateEmbedding } from "./embedding.service.js";
import { cosineSimilarity } from "../utils/cosineSimilarity.js";

const examples = JSON.parse(
    readFileSync(new URL("../datasets/codeExamples.json", import.meta.url), "utf-8")
);

let indexPromise = null;

async function buildExampleIndex() {
    const indexedExamples = [];
    console.log("Building example embedding index...");
    for (const example of examples) {
        const text = `Language: ${example.language}\nCode:\n${example.code}`;
        const embedding = await generateEmbedding(text);
        indexedExamples.push({
            ...example,
            embedding
        });
    }
    console.log(`Indexed ${indexedExamples.length} examples`);
    return indexedExamples;
}

export async function initializeExamples() {
    if (!indexPromise) {
        indexPromise = buildExampleIndex().catch(error => {
            indexPromise = null;
            throw error;
        });
    }
    return indexPromise;
}

export async function retrieveExamples(code, language, k = 3) {
    if (!Number.isInteger(k) || k < 1) {
        throw new Error("Top-K must be a positive integer");
    }
    const indexedExamples = await initializeExamples();
    const query = `Language: ${language}\nCode:\n${code}`;
    const queryEmbedding = await generateEmbedding(query);
    const rankedExamples = indexedExamples.map(example => {
        const { embedding, ...data } = example;
        return {
            ...data,
            similarity: cosineSimilarity(queryEmbedding, embedding)
        };
    });
    const retrieved = rankedExamples
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, k);
    console.log("Retrieved examples:");
    console.table(retrieved.map(example => ({
        id: example.id,
        language: example.language,
        category: example.category,
        similarity: example.similarity.toFixed(4)
    })));
    return retrieved;
}