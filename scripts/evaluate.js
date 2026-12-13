import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { runEvaluation } from "../backend/services/evaluation.service.js";

const reportPath = new URL(
    "../frontend/public/evaluation-results.json",
    import.meta.url
);

try {
    const report = await runEvaluation(process.argv.includes("--quick"));
    console.table(report.summaries);
    console.log(`Completed ${report.completed}/${report.planned} evaluations`);

    const previousReport = existsSync(reportPath)
        ? JSON.parse(readFileSync(reportPath, "utf8"))
        : null;

    if (report.completed === 0) {
        console.log("No successful evaluations. Existing report preserved.");
    } else if (previousReport && (
        previousReport.completed > report.completed ||
        (!previousReport.quick && report.quick)
    )) {
        console.log("Previous report has better coverage. Existing report preserved.");
    } else {
        writeFileSync(reportPath, JSON.stringify(report, null, 2));
        console.log("Evaluation report saved.");
    }

    if (report.completed !== report.planned) {
        console.log("Evaluation incomplete.");
        process.exitCode = 1;
    }
} catch (error) {
    console.error("Evaluation failed:", error.status || error.name);
    process.exitCode = 1;
}