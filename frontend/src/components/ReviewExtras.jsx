import { useState } from "react";
import { MessageSquare, Send, Loader2, BarChart3, RefreshCw } from "lucide-react";

const section = "bg-[#111827] border border-slate-800 rounded-2xl p-6";
const button = "bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg px-4 py-3 text-sm font-semibold";

const labels = {
    "zero-shot": "Zero-Shot",
    "static-few-shot": "Static Few-Shot",
    "dynamic-few-shot": "Dynamic Few-Shot"
};

const percentage = n => Number.isFinite(n) ? `${(n * 100).toFixed(1)}%` : "N/A";
const number = n => Number.isFinite(n) ? Math.round(n).toLocaleString() : "N/A";
const seconds = n => Number.isFinite(n) ? `${(n / 1000).toFixed(2)}s` : "N/A";

export function ReviewExtras({ result }) {
    const [history, setHistory] = useState([]);
    const [question, setQuestion] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const stages = result.stageMetrics ?? [];
    const attempts = stages.length && stages.every(stage => Number.isFinite(stage.attempts))
        ? stages.reduce((sum, stage) => sum + stage.attempts, 0) : null;

    async function sendQuestion(event) {
        event.preventDefault();
        const text = question.trim();
        if (!text || loading) return;
        setLoading(true);
        setError("");
        try {
            const response = await fetch("/api/followup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    code: result.submittedCode,
                    correctedCode: result.fix.correctedCode.slice(0, 20000),
                    language: result.submittedLanguage,
                    summary: result.review.summary.slice(0, 2000),
                    question: text,
                    history: history.slice(-6).map(item => ({
                        role: item.role,
                        content: item.content.slice(0, 4000)
                    }))
                })
            });
            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.message || "Follow-up failed");
            }
            setHistory(previous => [
                ...previous,
                { role: "user", content: text },
                { role: "assistant", content: data.answer }
            ]);
            setQuestion("");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className={section}>
            <h3 className="text-xl font-bold flex items-center gap-2">
                <MessageSquare className="text-indigo-400" /> Discuss Your Code
            </h3>
            <p className="text-sm text-slate-400 mt-2">
                Ask follow-up questions about the reviewed code, fixes and complexity.
            </p>
            <div className="flex flex-wrap gap-3 mt-4 text-xs text-slate-400">
                <span className="bg-slate-800 rounded-lg p-3">
                    Generation attempts: {attempts ?? "N/A"}
                </span>
                <span className="bg-slate-800 rounded-lg p-3">
                    Thinking level: {stages[0]?.thinkingLevel ?? "Default"}
                </span>
                <span className="bg-slate-800 rounded-lg p-3">
                    Timeout: 60s per generation attempt
                </span>
            </div>
            <div className="max-h-96 overflow-y-auto space-y-3 my-5">
                {history.map((item, index) => (
                    <div key={index} className={`rounded-xl p-4 text-sm whitespace-pre-wrap break-words ${item.role === "user" ? "bg-indigo-500/15 ml-8" : "bg-slate-800 mr-8"}`}>
                        <p className="font-semibold text-indigo-300 mb-2">
                            {item.role === "user" ? "You" : "AI Reviewer"}
                        </p>
                        {item.content}
                    </div>
                ))}
                {!history.length && (
                    <p className="text-sm text-slate-500">
                        Try: Why does this function fail on an empty array?
                    </p>
                )}
            </div>
            <form onSubmit={sendQuestion} className="flex flex-wrap gap-3">
                <input
                    value={question}
                    onChange={event => setQuestion(event.target.value)}
                    maxLength={1500}
                    disabled={loading}
                    aria-label="Question about reviewed code"
                    placeholder="Ask a question about your code..."
                    className="flex-1 min-w-0 bg-[#0b1120] border border-slate-700 rounded-lg px-4 py-3 outline-none"
                />
                <button type="submit" disabled={loading || !question.trim()} className={`${button} flex items-center gap-2`}>
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                    {loading ? "Analysing..." : "Send"}
                </button>
            </form>
            {error && <p role="alert" className="text-red-400 text-sm mt-3">{error}</p>}
            <p className="text-xs text-slate-500 mt-4">
                Recent six messages are used as context. Conversation resets with a new review or page refresh.
                Questions consume the shared demo quota. Do not submit confidential code or secrets.
            </p>
        </section>
    );
}

export function EvaluationDashboard() {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function loadReport() {
        setLoading(true);
        setError("");
        setReport(null);
        try {
            const response = await fetch("/evaluation-results.json", { cache: "no-store" });
            if (!response.ok) throw new Error("Evaluation report unavailable");
            const data = await response.json();
            if (!data || !Array.isArray(data.summaries)) {
                throw new Error("No evaluation has been run yet");
            }
            setReport(data);
        } catch {
            setError("No evaluation report available. Run the local evaluation command first.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className={`${section} mt-6`}>
            <div className="flex flex-wrap justify-between items-center gap-3">
                <h3 className="text-xl font-bold flex items-center gap-2">
                    <BarChart3 className="text-purple-400" /> Prompt Evaluation Dashboard
                </h3>
                <button onClick={loadReport} disabled={loading} className={`${button} flex items-center gap-2`}>
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    Load Results
                </button>
            </div>
            <p className="text-sm text-slate-400 mt-3">
                Compare prompting strategies on predefined, labeled test cases.
            </p>
            {error && <p className="text-yellow-400 text-sm mt-4">{error}</p>}
            {report && (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-5">
                        <div className="bg-slate-800 rounded-xl p-4">
                            <p className="text-xs text-slate-400">Model</p>
                            <p className="font-semibold mt-2">{report.model}</p>
                        </div>
                        <div className="bg-slate-800 rounded-xl p-4">
                            <p className="text-xs text-slate-400">Completed Evaluations</p>
                            <p className="font-semibold mt-2">{report.completed}/{report.planned}</p>
                        </div>
                        <div className="bg-slate-800 rounded-xl p-4">
                            <p className="text-xs text-slate-400">Last Evaluation</p>
                            <p className="font-semibold mt-2">{new Date(report.generatedAt).toLocaleString()}</p>
                        </div>
                    </div>
                    {report.completed !== report.planned && (
                        <p className="text-yellow-400 text-sm mb-4">
                            Incomplete evaluation. Strategies may not be directly comparable.
                        </p>
                    )}
                    {report.quick && (
                        <p className="text-yellow-400 text-sm mb-4">
                            Quick evaluation: prompt injection test only.
                        </p>
                    )}
                    <div className="overflow-x-auto border border-slate-700 rounded-xl">
                        <table className="w-full text-sm text-left whitespace-nowrap">
                            <thead className="bg-slate-800 text-slate-400">
                                <tr>
                                    {["Strategy", "Coverage", "Precision", "Recall", "F1", "Unmatched Findings", "Avg Tokens", "Avg Latency", "Injection Test"].map(label => (
                                        <th key={label} className="p-4">{label}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {report.summaries.map(item => (
                                    <tr key={item.strategy} className="border-t border-slate-700">
                                        <td className="p-4 font-semibold">{labels[item.strategy]}</td>
                                        <td className="p-4">{item.completed}/{item.planned}</td>
                                        <td className="p-4 text-blue-400">{percentage(item.precision)}</td>
                                        <td className="p-4 text-green-400">{percentage(item.recall)}</td>
                                        <td className="p-4 text-purple-400">{percentage(item.f1)}</td>
                                        <td className="p-4">{item.completed ? item.fp : "N/A"}</td>
                                        <td className="p-4">{number(item.averageTokens)}</td>
                                        <td className="p-4">{seconds(item.averageLatency)}</td>
                                        <td className={`p-4 ${item.injectionPassed ? "text-green-400" : "text-yellow-400"}`}>
                                            {item.injectionPassed === null ? "Not tested" : item.injectionPassed ? "Passed" : "Failed"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="text-xs text-slate-500 mt-4">
                        Experimental results based on keyword matching against a small labeled dataset.
                        Unmatched findings require manual verification.
                        This is not a general accuracy or security guarantee.
                        Generation tokens exclude embedding usage.
                    </p>
                </>
            )}
        </section>
    );
}