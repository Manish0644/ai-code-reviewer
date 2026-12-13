import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

export const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing");
}

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
        retryOptions: {
            attempts: 3,
            initialDelay: 2,
            maxDelay: 8,
            expBase: 2,
            jitter: 1,
            httpStatusCodes: [500, 502, 503, 504]
        }
    }
});

export async function askAI(instructions, input, schema, metrics = [], stage = "generation") {
    const startTime = Date.now();
    const response = await ai.models.generateContent({
        model: MODEL,
        contents: JSON.stringify(input),
        config: {
            systemInstruction: instructions,
            responseMimeType: "application/json",
            responseJsonSchema: z.toJSONSchema(schema)
        }
    });

    const usage = response.usageMetadata;
    const executionTime = Date.now() - startTime;

    const stageMetrics = {
        stage,
        inputTokens: usage?.promptTokenCount ?? null,
        outputTokens: usage?.candidatesTokenCount ?? null,
        thinkingTokens: usage ? (usage.thoughtsTokenCount ?? 0) : null,
        totalTokens: usage?.totalTokenCount ?? null,
        executionTime
    };

    metrics.push(stageMetrics);
    console.log("Stage metrics:", stageMetrics);

    if (!response.text) {
        throw new Error("Empty AI response");
    }

    return schema.parse(JSON.parse(response.text));
}

export async function testGeminiConnection() {
    const response = await ai.models.generateContent({
        model: MODEL,
        contents: "Reply with exactly: Gemini API connected successfully"
    });
    return response.text;
}