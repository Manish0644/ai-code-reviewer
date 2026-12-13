import { retrieveExamples } from "./backend/services/retrieval.service.js";

async function test() {
    const code = `function average(arr) {
        return arr.reduce((a, b) => a + b) / arr.length;
    }`;
    const examples = await retrieveExamples(code, "javascript", 3);
    console.log("\nTop 3 Retrieved Examples:");
    console.log(JSON.stringify(examples, null, 2));
}

test().catch(error => {
    console.error("Retrieval failed:", error.message);
    process.exitCode = 1;
});