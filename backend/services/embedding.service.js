import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

export const EMBEDDING_MODEL = "gemini-embedding-001";
export const EMBEDDING_DIMENSIONS = 768;

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
        timeout: 30000,
        retryOptions: { attempts: 1 }
    }
});

export async function generateEmbedding(text) {
    if (typeof text !== "string" || !text.trim()) {
        throw new Error("Valid text is required for embedding");
    }
    const startTime = Date.now();
    const response = await ai.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: text,
        config: {
            taskType: "SEMANTIC_SIMILARITY",
            outputDimensionality: EMBEDDING_DIMENSIONS
        }
    });
    const embedding = response.embeddings?.[0]?.values;
    if (!Array.isArray(embedding) ||
        embedding.length !== EMBEDDING_DIMENSIONS ||
        !embedding.every(Number.isFinite)) {
        throw new Error("Invalid embedding response");
    }
    console.log("Embedding dimensions:", embedding.length);
    console.log(`Embedding execution time: ${Date.now() - startTime} ms`);
    return embedding;
}