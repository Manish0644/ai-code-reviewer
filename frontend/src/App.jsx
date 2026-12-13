import { useState } from "react";
import {
    Code2, Sparkles, Loader2, ShieldCheck, AlertTriangle,
    Copy, Clock, CheckCircle2, Bug, Terminal, Zap, Brain,
    Layers, RotateCcw, Database, Search, BarChart3
} from "lucide-react";

const initialCode = `function average(arr) {
    return arr.reduce((a, b) => a + b) / arr.length;
}`;

const strategies = [
    {
        id: "zero-shot",
        title: "Zero-Shot",
        subtitle: "Instruction-based prompting",
        description: "Analyse source code using system instructions without reference examples.",
        footer: "Lower input token usage",
        icon: Zap,
        color: "text-blue-400",
        background: "bg-blue-500/10"
    },
    {
        id: "static-few-shot",
        title: "Static Few-Shot",
        subtitle: "Example-based prompting",
        description: "Analyse source code using predefined examples of bugs and vulnerabilities.",
        footer: "Five reference examples",
        icon: Layers,
        color: "text-purple-400",
        background: "bg-purple-500/10"
    },
    {
        id: "dynamic-few-shot",
        title: "Dynamic Few-Shot",
        subtitle: "Embedding-based retrieval",
        description: "Retrieve relevant code examples dynamically using semantic similarity.",
        footer: "Top-3 retrieval · 768 dimensions",
        icon: Database,
        color: "text-cyan-400",
        background: "bg-cyan-500/10"
    }
];

const modes = [
    {
        id: "fast",
        title: "Fast Review",
        subtitle: "Single LLM generation call",
        description: "Review, fix and validate your code in one request. Optimized for speed.",
        footer: "Lower API usage",
        icon: Zap,
        color: "text-yellow-400",
        background: "bg-yellow-500/10"
    },
    {
        id: "deep",
        title: "Deep Review",
        subtitle: "Three sequential LLM generation calls",
        description: "Dedicated review, correction and reflection stages for detailed analysis.",
        footer: "Separate validation stage",
        icon: Brain,
        color: "text-purple-400",
        background: "bg-purple-500/10"
    }
];

const strategyLabels = {
    "zero-shot": "Zero-Shot",
    "static-few-shot": "Static Few-Shot",
    "dynamic-few-shot": "Dynamic Few-Shot"
};

const languageLabels = {
    javascript: "JavaScript",
    typescript: "TypeScript",
    java: "Java",
    python: "Python",
    cpp: "C++"
};

const stageLabels = {
    "fast-review": "Fast Review",
    review: "Code Review",
    correction: "Code Correction",
    validation: "AI Validation"
};

const severityColor = {
    CRITICAL: "text-red-400 bg-red-500/10",
    HIGH: "text-red-400 bg-red-500/10",
    MEDIUM: "text-yellow-400 bg-yellow-500/10",
    LOW: "text-blue-400 bg-blue-500/10"
};

const sectionClass = "bg-[#111827] border border-slate-800 rounded-2xl";

const formatNumber = value =>
    typeof value === "number" && Number.isFinite(value)
        ? value.toLocaleString("en-IN")
        : "N/A";

const formatTime = value => {
    const milliseconds = parseFloat(value);
    return Number.isFinite(milliseconds)
        ? `${(milliseconds / 1000).toFixed(2)} sec`
        : "N/A";
};

// Reusable Selection Card
function SelectionCard({ item, selected, onSelect, disabled }) {
    const Icon = item.icon;
    return (
        <button
            onClick={() => onSelect(item.id)}
            disabled={disabled}
            aria-pressed={selected}
            className={`text-left p-5 rounded-2xl border transition ${
                selected
                    ? "border-indigo-500 bg-indigo-500/10"
                    : "border-slate-800 bg-[#111827] hover:border-slate-600"
            } disabled:opacity-60`}
        >
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl ${item.background}`}>
                        <Icon size={23} className={item.color} />
                    </div>
                    <div>
                        <h3 className="font-bold">{item.title}</h3>
                        <p className="text-xs text-slate-400 mt-1">{item.subtitle}</p>
                    </div>
                </div>
                {selected && <CheckCircle2 className="text-indigo-400 shrink-0" size={21} />}
            </div>
            <p className="text-sm text-slate-400 mt-4">{item.description}</p>
            <span className={`inline-block mt-3 text-xs ${item.color}`}>{item.footer}</span>
        </button>
    );
}

// Reusable Metric Card
function MetricCard({ label, value, color = "text-slate-100", icon: Icon, large = false }) {
    return (
        <div className="bg-slate-800/50 p-4 rounded-xl">
            <p className="text-sm text-slate-400 flex items-center gap-1">
                {Icon && <Icon size={14} />}
                {label}
            </p>
            <p className={`mt-2 font-semibold break-words ${large ? "text-2xl" : "text-sm"} ${color}`}>
                {value}
            </p>
        </div>
    );
}

// Dynamic Few-Shot Retrieval Results
function RetrievalResults({ result }) {
    if (result.strategy !== "dynamic-few-shot") return null;
    const examples = result.retrievedExamples ?? [];
    return (
        <section className={`${sectionClass} p-6`}>
            <h3 className="font-bold text-xl flex items-center gap-2 mb-2">
                <Database className="text-cyan-400" />
                Dynamic Few-Shot Retrieval
            </h3>
            <p className="text-sm text-slate-400 mb-5">
                Reference examples selected using Gemini embeddings and cosine similarity.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <MetricCard label="Examples Retrieved" value={examples.length} color="text-indigo-400" />
                <MetricCard label="Embedding Dimensions" value={768} color="text-cyan-400" />
                <MetricCard label="Prompt Preparation" value={result.promptPreparationTime ?? "N/A"} color="text-green-400" />
            </div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
                <Search size={18} className="text-indigo-400" />
                Retrieved Reference Examples
            </h4>
            <div className="space-y-4">
                {examples.map((example, index) => (
                    <div key={example.id} className="border border-slate-700 bg-slate-800/30 rounded-xl p-4">
                        <div className="flex flex-wrap justify-between items-center gap-3 mb-3">
                            <div className="flex items-center gap-3">
                                <span className="bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-lg text-sm">
                                    #{index + 1}
                                </span>
                                <div>
                                    <p className="font-semibold">
                                        {languageLabels[example.language] ?? example.language}
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        Example ID: {example.id} · {example.category}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-slate-400">Cosine Similarity</p>
                                <p className="text-lg font-bold text-cyan-400">
                                    {example.similarity.toFixed(4)}
                                </p>
                            </div>
                        </div>
                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-indigo-500 rounded-full"
                                style={{ width: `${Math.max(0, Math.min(1, example.similarity)) * 100}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
            <p className="text-xs text-slate-500 mt-4">
                Similarity scores estimate semantic relevance, not code correctness.
                Example embeddings are cached in server memory.
            </p>
        </section>
    );
}

// LLM Performance Metrics Dashboard
function PerformanceMetrics({ result }) {
    const usage = result.tokenUsage;
    const stages = result.stageMetrics ?? [];
    if (!usage) return null;

    const tokenTypes = [
        {
            label: "Input",
            value: usage.inputTokens,
            color: "text-blue-400",
            background: "bg-blue-500"
        },
        {
            label: "Output",
            value: usage.outputTokens,
            color: "text-green-400",
            background: "bg-green-500"
        },
        {
            label: "Thinking",
            value: usage.thinkingTokens,
            color: "text-purple-400",
            background: "bg-purple-500"
        }
    ];

    const hasDistribution = tokenTypes.every(
        item => typeof item.value === "number" && Number.isFinite(item.value) && item.value >= 0
    );
    const distributionTotal = hasDistribution
        ? tokenTypes.reduce((sum, item) => sum + item.value, 0)
        : 0;

    return (
        <section className={`${sectionClass} p-6`}>
            <h3 className="font-bold text-xl flex items-center gap-2 mb-2">
                <BarChart3 className="text-indigo-400" />
                LLM Performance Metrics
            </h3>
            <p className="text-sm text-slate-400 mb-6">
                Actual token usage and execution metrics reported by Gemini.
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <MetricCard label="Input Tokens" value={formatNumber(usage.inputTokens)} color="text-blue-400" large />
                <MetricCard label="Output Tokens" value={formatNumber(usage.outputTokens)} color="text-green-400" large />
                <MetricCard label="Thinking Tokens" value={formatNumber(usage.thinkingTokens)} color="text-purple-400" large />
                <MetricCard label="Total Tokens" value={formatNumber(usage.totalTokens)} color="text-indigo-400" large />
            </div>

            {/* TOKEN DISTRIBUTION */}
            <h4 className="font-semibold mb-4">Token Distribution</h4>
            {distributionTotal > 0 ? (
                <>
                    <div className="flex h-8 rounded-lg overflow-hidden bg-slate-800">
                        {tokenTypes.map(item => {
                            const percentage = item.value / distributionTotal * 100;
                            return (
                                <div
                                    key={item.label}
                                    title={`${item.label}: ${percentage.toFixed(1)}%`}
                                    className={`${item.background} flex justify-center items-center text-xs font-semibold text-white overflow-hidden`}
                                    style={{ width: `${percentage}%` }}
                                >
                                    {percentage >= 8 && `${percentage.toFixed(1)}%`}
                                </div>
                            );
                        })}
                    </div>
                    <div className="flex flex-wrap gap-5 mt-4 mb-6">
                        {tokenTypes.map(item => (
                            <div key={item.label} className="flex items-center gap-2 text-sm text-slate-400">
                                <span className={`w-3 h-3 rounded-sm ${item.background}`} />
                                {item.label}: {formatNumber(item.value)}
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <p className="text-sm text-slate-500 mb-6">Token distribution unavailable.</p>
            )}

            {/* STAGE-WISE METRICS */}
            <h4 className="font-semibold mb-4 flex items-center gap-2">
                <Layers size={18} className="text-indigo-400" />
                Stage-wise Performance
            </h4>
            {stages.length > 0 ? (
                <div className="overflow-x-auto border border-slate-700 rounded-xl">
                    <table className="w-full text-sm text-left whitespace-nowrap">
                        <thead className="bg-slate-800 text-slate-400">
                            <tr>
                                <th className="p-4">Stage</th>
                                <th className="p-4">Input</th>
                                <th className="p-4">Output</th>
                                <th className="p-4">Thinking</th>
                                <th className="p-4">Total</th>
                                <th className="p-4">Execution Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stages.map((stage, index) => (
                                <tr key={index} className="border-t border-slate-700">
                                    <td className="p-4 font-medium">{stageLabels[stage.stage] ?? stage.stage}</td>
                                    <td className="p-4 text-blue-400">{formatNumber(stage.inputTokens)}</td>
                                    <td className="p-4 text-green-400">{formatNumber(stage.outputTokens)}</td>
                                    <td className="p-4 text-purple-400">{formatNumber(stage.thinkingTokens)}</td>
                                    <td className="p-4 text-indigo-400">{formatNumber(stage.totalTokens)}</td>
                                    <td className="p-4 text-cyan-400">{formatTime(stage.executionTime)}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-slate-800/50 border-t border-slate-700 font-semibold">
                            <tr>
                                <td className="p-4">Total</td>
                                <td className="p-4">{formatNumber(usage.inputTokens)}</td>
                                <td className="p-4">{formatNumber(usage.outputTokens)}</td>
                                <td className="p-4">{formatNumber(usage.thinkingTokens)}</td>
                                <td className="p-4 text-indigo-400">{formatNumber(usage.totalTokens)}</td>
                                <td className="p-4">
                                    {stages.every(stage => Number.isFinite(stage.executionTime))
                                        ? formatTime(stages.reduce((sum, stage) => sum + stage.executionTime, 0))
                                        : "N/A"}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            ) : (
                <p className="text-sm text-slate-500">Stage metrics unavailable.</p>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                <MetricCard label="Generation Calls" value={result.apiCalls} color="text-indigo-400" />
                <MetricCard label="Prompt Preparation" value={result.promptPreparationTime ?? "N/A"} color="text-green-400" />
                <MetricCard label="Total Execution Time" value={formatTime(result.executionTime)} icon={Clock} />
            </div>
            <p className="text-xs text-slate-500 mt-5 leading-relaxed">
                Metrics represent successful LLM generation responses.
                Embedding tokens and internal retry attempts are not included.
                Token distribution is calculated from the reported input, output and thinking tokens.
            </p>
        </section>
    );
}

// Review Summary
function ReviewSummary({ result, loading, mode, strategy }) {
    return (
        <section className={`${sectionClass} p-6`}>
            <h3 className="font-semibold text-lg mb-6">Review Summary</h3>
            <div className="mb-6 flex items-start gap-3 bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-4">
                <AlertTriangle size={20} className="text-yellow-400 shrink-0 mt-0.5" />
                <div>
                    <h4 className="text-sm font-semibold text-yellow-400">Gemini API — Free Tier</h4>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                        This application uses the free tier of the Gemini API.
                        Code analysis may take longer depending on server load and review complexity.
                    </p>
                </div>
            </div>
            {loading ? (
                <div className="flex flex-col items-center justify-center min-h-[350px] gap-4">
                    <Loader2 size={45} className="animate-spin text-indigo-400" />
                    <p className="text-slate-300 font-medium">
                        {mode === "fast" ? "Running Fast Review..." : "Running Deep Review..."}
                    </p>
                    <p className="text-sm text-slate-500 text-center">
                        {strategy === "dynamic-few-shot"
                            ? "Retrieving relevant examples and analysing source code."
                            : mode === "fast"
                                ? "Reviewing, correcting and validating code in one generation call."
                                : "Performing dedicated review, correction and reflection."}
                    </p>
                    <span className="text-xs bg-slate-800 px-4 py-2 rounded-full text-indigo-300">
                        {strategyLabels[strategy]}
                    </span>
                </div>
            ) : result ? (
                <div className="space-y-6">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs px-3 py-2 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center gap-2">
                            {result.mode === "fast" ? <Zap size={14} /> : <Brain size={14} />}
                            {result.mode === "fast" ? "Fast Review" : "Deep Review"}
                        </span>
                        <span className="text-xs px-3 py-2 rounded-lg bg-purple-500/10 text-purple-400 flex items-center gap-2">
                            <Sparkles size={14} />
                            {strategyLabels[result.strategy ?? "zero-shot"]}
                        </span>
                        <span className="text-xs px-3 py-2 rounded-lg bg-slate-800 text-slate-300 flex items-center gap-2">
                            <Layers size={14} />
                            {result.apiCalls} Generation {result.apiCalls === 1 ? "Call" : "Calls"}
                        </span>
                    </div>
                    <div>
                        <p className="text-slate-400 text-sm">Code Quality Score</p>
                        <h2 className="text-5xl font-bold text-indigo-400 mt-2">
                            {result.review.score}
                            <span className="text-xl text-slate-500">/100</span>
                        </h2>
                        <div className="h-2 bg-slate-800 rounded-full mt-4 overflow-hidden">
                            <div
                                className="bg-indigo-500 h-full rounded-full"
                                style={{ width: `${Math.max(0, Math.min(100, result.review.score))}%` }}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <MetricCard label="Time Complexity" value={result.review.timeComplexity} color="text-cyan-400" />
                        <MetricCard label="Space Complexity" value={result.review.spaceComplexity} color="text-cyan-400" />
                        <MetricCard label="Issues Found" value={result.review.issues.length} color="text-orange-400" />
                        <MetricCard label="Execution Time" value={formatTime(result.executionTime)} icon={Clock} />
                        <MetricCard label="Examples Used" value={result.examplesUsed ?? 0} color="text-purple-400" />
                        <MetricCard label="Total Generation Tokens" value={formatNumber(result.tokenUsage?.totalTokens)} color="text-indigo-400" />
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">{result.review.summary}</p>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center min-h-[350px] text-slate-500 gap-4">
                    <Code2 size={55} />
                    <p>Submit your code to see analysis.</p>
                </div>
            )}
        </section>
    );
}

// Identified Issues
function IssuesSection({ result }) {
    return (
        <section className={`${sectionClass} p-6`}>
            <h3 className="font-bold text-xl flex items-center gap-2 mb-5">
                <Bug className="text-orange-400" /> Identified Issues
            </h3>
            {result.review.issues.length === 0 && (
                <p className="text-green-400">No issues identified by AI.</p>
            )}
            <div className="space-y-4">
                {result.review.issues.map((issue, index) => (
                    <div key={index} className="border border-slate-700 rounded-xl p-4 bg-slate-800/30">
                        <div className="flex items-center gap-3 mb-3">
                            <span className={`text-xs font-bold rounded-md px-3 py-1 ${severityColor[issue.severity]}`}>
                                {issue.severity}
                            </span>
                            <span className="text-sm text-slate-400">{issue.type}</span>
                        </div>
                        <p className="text-slate-200">{issue.description}</p>
                        <p className="text-sm text-green-400 mt-3">Suggestion: {issue.suggestion}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}

// Corrected Code
function CorrectedCode({ result, copied, copyCode }) {
    return (
        <section className={`${sectionClass} overflow-hidden`}>
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
                <h3 className="font-bold text-xl text-green-400">Corrected Code</h3>
                <button
                    onClick={copyCode}
                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm"
                >
                    {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                    {copied ? "Copied!" : "Copy"}
                </button>
            </div>
            <pre className="p-6 bg-[#0b1120] text-sm text-green-300 overflow-x-auto">
                <code>{result.fix.correctedCode}</code>
            </pre>
            <div className="p-6">
                <h4 className="font-semibold mb-4">Changes Made</h4>
                {result.fix.changes.map((change, index) => (
                    <div key={index} className="flex items-start gap-3 mb-3 text-sm text-slate-300">
                        <CheckCircle2 size={18} className="text-green-400 shrink-0" />
                        {change}
                    </div>
                ))}
                <p className="text-sm text-slate-400 mt-4">{result.fix.explanation}</p>
            </div>
        </section>
    );
}

// AI Validation
function ValidationSection({ result }) {
    const passed = result.status === "AI_REVIEW_PASSED";
    return (
        <section className={`${sectionClass} p-6`}>
            <h3 className="text-xl font-bold flex items-center gap-2">
                <ShieldCheck className="text-indigo-400" /> AI Validation
            </h3>
            <div className={`mt-4 p-4 rounded-xl ${
                passed ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-400"
            }`}>
                {passed ? "AI Review Passed" : "Needs Manual Review"}
            </div>
            {result.mode === "fast" && (
                <p className="text-xs text-yellow-400 mt-3">
                    Fast Review uses same-call validation. Independent verification is recommended.
                </p>
            )}
            <p className="text-slate-300 text-sm mt-4 leading-relaxed">
                {result.validation.explanation}
            </p>
            {result.validation.remainingIssues.map((issue, index) => (
                <p key={index} className="text-orange-400 text-sm mt-3">
                    Remaining issue: {issue}
                </p>
            ))}
            {result.validation.introducedBugs.map((bug, index) => (
                <p key={index} className="text-red-400 text-sm mt-3">
                    Introduced bug: {bug}
                </p>
            ))}
            <p className="mt-4 text-xs text-slate-500">
                AI validation does not guarantee correctness.
                Always execute tests before using generated code.
            </p>
        </section>
    );
}

function App() {
    const [code, setCode] = useState(initialCode);
    const [language, setLanguage] = useState("javascript");
    const [mode, setMode] = useState("fast");
    const [strategy, setStrategy] = useState("zero-shot");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);

    // API Integration
    const reviewCode = async () => {
        if (!code.trim()) {
            setError("Please enter some code.");
            return;
        }
        setLoading(true);
        setError("");
        setResult(null);
        setCopied(false);
        try {
            const response = await fetch("/api/review", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code, language, mode, strategy })
            });
            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.message || "Code review failed");
            }
            setResult(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(result.fix.correctedCode);
            setCopied(true);
        } catch {
            setError("Unable to copy code.");
        }
    };

    const resetEditor = () => {
        setCode("");
        setResult(null);
        setError("");
        setCopied(false);
    };

    return (
        <div className="min-h-screen bg-[#090e1a] text-slate-100">
            {/* NAVBAR */}
            <nav className="border-b border-slate-800 bg-[#0d1322]">
                <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-600 p-3 rounded-xl">
                            <Code2 size={25} />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">AI Code Reviewer</h1>
                            <p className="text-xs text-slate-400">Intelligent Code Analysis</p>
                        </div>
                    </div>
                    <span className="text-sm text-indigo-400">Powered by Gemini</span>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto p-6">
                {/* HERO */}
                <div className="my-8">
                    <h2 className="text-4xl font-bold">
                        Write Better Code <span className="text-indigo-400">with AI</span>
                    </h2>
                    <p className="text-slate-400 mt-3">
                        Analyse bugs, optimize performance and generate improved code automatically.
                    </p>
                </div>

                {/* STRATEGY SELECTION */}
                <h3 className="text-lg font-semibold mb-3">Prompting Strategy</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {strategies.map(item => (
                        <SelectionCard
                            key={item.id}
                            item={item}
                            selected={strategy === item.id}
                            onSelect={setStrategy}
                            disabled={loading}
                        />
                    ))}
                </div>

                {/* REVIEW MODE */}
                <h3 className="text-lg font-semibold mb-3">Review Mode</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {modes.map(item => (
                        <SelectionCard
                            key={item.id}
                            item={item}
                            selected={mode === item.id}
                            onSelect={setMode}
                            disabled={loading}
                        />
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* SOURCE CODE EDITOR */}
                    <section className={`${sectionClass} overflow-hidden`}>
                        <div className="flex flex-wrap gap-3 justify-between items-center p-5 border-b border-slate-800">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Terminal size={18} /> Source Code
                            </h3>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={resetEditor}
                                    disabled={loading}
                                    title="Clear editor"
                                    aria-label="Clear editor"
                                    className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg disabled:opacity-50"
                                >
                                    <RotateCcw size={16} />
                                </button>
                                <select
                                    value={language}
                                    onChange={e => setLanguage(e.target.value)}
                                    disabled={loading}
                                    aria-label="Programming language"
                                    className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                                >
                                    {Object.entries(languageLabels).map(([value, label]) => (
                                        <option key={value} value={value}>{label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <textarea
                            value={code}
                            onChange={e => setCode(e.target.value)}
                            disabled={loading}
                            spellCheck={false}
                            maxLength={20000}
                            aria-label="Source code"
                            placeholder="Paste your source code here..."
                            className="w-full min-h-[350px] bg-[#0b1120] p-5 font-mono text-sm text-indigo-200 outline-none resize-y"
                        />
                        <div className="px-5 pt-2 text-xs text-slate-500 flex justify-between">
                            <span>{code.split("\n").length} lines</span>
                            <span>{code.length}/20000 characters</span>
                        </div>
                        <div className="px-5 pt-4 flex flex-wrap gap-2">
                            <span className="text-xs bg-indigo-500/10 text-indigo-400 px-3 py-2 rounded-lg">
                                {strategyLabels[strategy]}
                            </span>
                            <span className="text-xs bg-slate-800 text-slate-300 px-3 py-2 rounded-lg">
                                {mode === "fast" ? "1 Generation Call" : "3 Generation Calls"}
                            </span>
                            {strategy === "dynamic-few-shot" && (
                                <span className="text-xs bg-cyan-500/10 text-cyan-400 px-3 py-2 rounded-lg">
                                    Embedding Retrieval
                                </span>
                            )}
                        </div>
                        <div className="p-5">
                            <button
                                onClick={reviewCode}
                                disabled={loading || !code.trim()}
                                className="w-full flex justify-center items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 py-3 rounded-xl font-semibold transition"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="animate-spin" size={20} />
                                        Analysing Code...
                                    </>
                                ) : (
                                    <>
                                        {mode === "fast" ? <Zap size={20} /> : <Brain size={20} />}
                                        {mode === "fast" ? "Run Fast Review" : "Run Deep Review"}
                                    </>
                                )}
                            </button>
                        </div>
                    </section>

                    <ReviewSummary
                        result={result}
                        loading={loading}
                        mode={mode}
                        strategy={strategy}
                    />
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                    <div role="alert" className="mt-6 bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl flex items-center gap-3">
                        <AlertTriangle size={20} />
                        {error}
                    </div>
                )}

                {/* REVIEW RESULTS */}
                {result && (
                    <div className="mt-6 space-y-6">
                        <RetrievalResults result={result} />
                        <PerformanceMetrics result={result} />
                        <IssuesSection result={result} />
                        <CorrectedCode result={result} copied={copied} copyCode={copyCode} />
                        <ValidationSection result={result} />
                    </div>
                )}
            </main>

            {/* FOOTER */}
            <footer className="text-center text-slate-500 text-sm border-t border-slate-800 p-6 mt-10">
                <div className="flex justify-center items-center gap-2">
                    <Sparkles size={15} />
                    AI Code Reviewer — React, Node.js & Gemini AI
                </div>
            </footer>
        </div>
    );
}

export default App;