import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

export const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing");
}

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

export async function askAI(instructions, input, schema) {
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

    if (!response.text) {
        throw new Error("Empty AI response");
    }

    console.log("Token usage:", response.usageMetadata);
    console.log(`LLM execution time: ${Date.now() - startTime} ms`);
    return schema.parse(JSON.parse(response.text));
}

export async function testGeminiConnection() {
    const response = await ai.models.generateContent({
        model: MODEL,
        contents: "Reply with exactly: Gemini API connected successfully"
    });
    return response.text;
}