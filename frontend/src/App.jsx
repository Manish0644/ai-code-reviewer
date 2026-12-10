
import { useState } from "react";

import {
    Code2,
    Sparkles,
    Loader2,
    ShieldCheck,
    AlertTriangle,
    Copy,
    Clock,
    CheckCircle2,
    Bug,
    Terminal,
    Zap,
    Brain,
    Layers,
    RotateCcw
} from "lucide-react";

const initialCode = `function average(arr) {
    return arr.reduce((a, b) => a + b) / arr.length;
}`;

function App() {

    // ==========================================
    // 1. STATE MANAGEMENT
    // ==========================================

    const [code, setCode] = useState(initialCode);
    const [language, setLanguage] = useState("javascript");

    const [mode, setMode] = useState("fast");

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);

    // ==========================================
    // 2. API INTEGRATION
    // ==========================================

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

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    code,
                    language,
                    mode
                })

            });

            const data = await response.json();

            if (!response.ok || !data.success) {

                throw new Error(
                    data.message || "Code review failed"
                );

            }

            setResult(data);

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);

        }

    };

    // ==========================================
    // 3. COPY CODE
    // ==========================================

    const copyCode = async () => {

        try {

            await navigator.clipboard.writeText(
                result.fix.correctedCode
            );

            setCopied(true);

        } catch {

            setError("Unable to copy code.");

        }

    };

    // ==========================================
    // 4. RESET EDITOR
    // ==========================================

    const resetEditor = () => {

        setCode("");
        setResult(null);
        setError("");
        setCopied(false);

    };

    // ==========================================
    // 5. SEVERITY COLORS
    // ==========================================

    const severityColor = {

        CRITICAL: "text-red-400 bg-red-500/10",

        HIGH: "text-red-400 bg-red-500/10",

        MEDIUM: "text-yellow-400 bg-yellow-500/10",

        LOW: "text-blue-400 bg-blue-500/10"

    };

    return (

        <div className="min-h-screen bg-[#090e1a] text-slate-100">

            {/* ================================= */}
            {/* NAVBAR                            */}
            {/* ================================= */}

            <nav className="border-b border-slate-800 bg-[#0d1322]">

                <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">

                    <div className="flex items-center gap-3">

                        <div className="bg-indigo-600 p-3 rounded-xl">

                            <Code2 size={25} />

                        </div>

                        <div>

                            <h1 className="text-xl font-bold">
                                AI Code Reviewer
                            </h1>

                            <p className="text-xs text-slate-400">
                                Intelligent Code Analysis
                            </p>

                        </div>

                    </div>

                    <span className="text-sm text-indigo-400">
                        Powered by Gemini
                    </span>

                </div>

            </nav>


            <main className="max-w-7xl mx-auto p-6">

                {/* ================================= */}
                {/* HERO SECTION                      */}
                {/* ================================= */}

                <div className="my-8">

                    <h2 className="text-4xl font-bold">

                        Write Better Code

                        <span className="text-indigo-400">
                            {" "}with AI
                        </span>

                    </h2>

                    <p className="text-slate-400 mt-3">

                        Analyse bugs, optimize performance
                        and generate improved code automatically.

                    </p>

                </div>


                {/* ================================= */}
                {/* MODE SELECTION                    */}
                {/* ================================= */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

                    {/* FAST MODE */}

                    <button

                        onClick={() => setMode("fast")}

                        disabled={loading}

                        aria-pressed={mode === "fast"}

                        className={`text-left p-5 rounded-2xl border transition ${
                            mode === "fast"
                                ? "border-indigo-500 bg-indigo-500/10"
                                : "border-slate-800 bg-[#111827] hover:border-slate-600"
                        } disabled:opacity-60`}

                    >

                        <div className="flex items-center justify-between">

                            <div className="flex items-center gap-3">

                                <div className="p-3 rounded-xl bg-yellow-500/10">

                                    <Zap
                                        size={23}
                                        className="text-yellow-400"
                                    />

                                </div>

                                <div>

                                    <h3 className="font-bold">
                                        Fast Review
                                    </h3>

                                    <p className="text-xs text-slate-400 mt-1">
                                        Single LLM call
                                    </p>

                                </div>

                            </div>

                            {mode === "fast" && (

                                <CheckCircle2
                                    className="text-indigo-400"
                                    size={21}
                                />

                            )}

                        </div>

                        <p className="text-sm text-slate-400 mt-4">

                            Review, fix and validate your code
                            in one request. Optimized for speed.

                        </p>

                        <span className="inline-block mt-3 text-xs text-yellow-400">

                            Lower API usage

                        </span>

                    </button>


                    {/* DEEP MODE */}

                    <button

                        onClick={() => setMode("deep")}

                        disabled={loading}

                        aria-pressed={mode === "deep"}

                        className={`text-left p-5 rounded-2xl border transition ${
                            mode === "deep"
                                ? "border-indigo-500 bg-indigo-500/10"
                                : "border-slate-800 bg-[#111827] hover:border-slate-600"
                        } disabled:opacity-60`}

                    >

                        <div className="flex items-center justify-between">

                            <div className="flex items-center gap-3">

                                <div className="p-3 rounded-xl bg-purple-500/10">

                                    <Brain
                                        size={23}
                                        className="text-purple-400"
                                    />

                                </div>

                                <div>

                                    <h3 className="font-bold">
                                        Deep Review
                                    </h3>

                                    <p className="text-xs text-slate-400 mt-1">
                                        Three sequential LLM calls
                                    </p>

                                </div>

                            </div>

                            {mode === "deep" && (

                                <CheckCircle2
                                    className="text-indigo-400"
                                    size={21}
                                />

                            )}

                        </div>

                        <p className="text-sm text-slate-400 mt-4">

                            Dedicated review, correction
                            and reflection stages for
                            more detailed analysis.

                        </p>

                        <span className="inline-block mt-3 text-xs text-purple-400">

                            Separate validation stage

                        </span>

                    </button>

                </div>


                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* ================================= */}
                    {/* SOURCE CODE EDITOR                */}
                    {/* ================================= */}

                    <section className="bg-[#111827] border border-slate-800 rounded-2xl overflow-hidden">

                        <div className="flex flex-wrap gap-3 justify-between items-center p-5 border-b border-slate-800">

                            <h3 className="font-semibold flex items-center gap-2">

                                <Terminal size={18} />

                                Source Code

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

                                    onChange={(e) =>
                                        setLanguage(e.target.value)
                                    }

                                    disabled={loading}

                                    className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"

                                >

                                    <option value="javascript">
                                        JavaScript
                                    </option>

                                    <option value="java">
                                        Java
                                    </option>

                                    <option value="python">
                                        Python
                                    </option>

                                    <option value="cpp">
                                        C++
                                    </option>

                                    <option value="typescript">
                                        TypeScript
                                    </option>

                                </select>

                            </div>

                        </div>

                        <textarea

                            value={code}

                            onChange={(e) =>
                                setCode(e.target.value)
                            }

                            disabled={loading}

                            spellCheck={false}

                            maxLength={20000}

                            aria-label="Source code"

                            placeholder="Paste your source code here..."

                            className="w-full min-h-[350px] bg-[#0b1120] p-5 font-mono text-sm text-indigo-200 outline-none resize-y"

                        />

                        <div className="px-5 pt-2 text-xs text-slate-500 flex justify-between">

                            <span>
                                {code.split("\n").length} lines
                            </span>

                            <span>
                                {code.length}/20000 characters
                            </span>

                        </div>

                        <div className="p-5">

                            <button

                                onClick={reviewCode}

                                disabled={loading || !code.trim()}

                                className="w-full flex justify-center items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 py-3 rounded-xl font-semibold transition"

                            >

                                {loading ? (

                                    <>

                                        <Loader2
                                            className="animate-spin"
                                            size={20}
                                        />

                                        Analysing Code...

                                    </>

                                ) : (

                                    <>

                                        {mode === "fast" ? (

                                            <Zap size={20} />

                                        ) : (

                                            <Brain size={20} />

                                        )}

                                        {mode === "fast"
                                            ? "Run Fast Review"
                                            : "Run Deep Review"}

                                    </>

                                )}

                            </button>

                        </div>

                    </section>


                    {/* ================================= */}
                    {/* REVIEW SUMMARY                    */}
                    {/* ================================= */}

                    <section className="bg-[#111827] border border-slate-800 rounded-2xl p-6">

                        <h3 className="font-semibold text-lg mb-6">
                            Review Summary
                        </h3>
                        <div className="mb-6 flex items-start gap-3
                          bg-yellow-500/5 border border-yellow-500/20
                          rounded-xl p-4">

                          <AlertTriangle
                              size={20}
                              className="text-yellow-400 shrink-0 mt-0.5"
                          />

                          <div>
                              <h4 className="text-sm font-semibold text-yellow-400">
                                  Gemini API — Free Tier
                              </h4>

                              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                  This application uses the free tier of the Gemini API.
                                  Code analysis may take longer depending on server
                                  load and review complexity.
                              </p>
                          </div>

                      </div>

                        {loading ? (

                            <div className="flex flex-col items-center justify-center min-h-[350px] gap-4">

                                <Loader2

                                    size={45}

                                    className="animate-spin text-indigo-400"

                                />

                                <p className="text-slate-300 font-medium">

                                    {mode === "fast"
                                        ? "Running Fast Review..."
                                        : "Running Deep Review..."}

                                </p>

                                <p className="text-sm text-slate-500 text-center">

                                    {mode === "fast"

                                        ? "Reviewing, correcting and validating code in one API call."

                                        : "Performing dedicated review, correction and reflection."}

                                </p>

                                <span className="text-xs bg-slate-800 px-4 py-2 rounded-full text-indigo-300">

                                    {mode === "fast"
                                        ? "1 LLM Call"
                                        : "3 LLM Calls"}

                                </span>

                            </div>

                        ) : result ? (

                            <div className="space-y-6">

                                {/* MODE AND API CALLS */}

                                <div className="flex flex-wrap items-center gap-2">

                                    <span className="text-xs px-3 py-2 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center gap-2">

                                        {result.mode === "fast" ? (
                                            <Zap size={14} />
                                        ) : (
                                            <Brain size={14} />
                                        )}

                                        {result.mode === "fast"
                                            ? "Fast Review"
                                            : "Deep Review"}

                                    </span>

                                    <span className="text-xs px-3 py-2 rounded-lg bg-slate-800 text-slate-300 flex items-center gap-2">

                                        <Layers size={14} />

                                        {result.apiCalls} API {result.apiCalls === 1 ? "Call" : "Calls"}

                                    </span>

                                </div>


                                {/* QUALITY SCORE */}

                                <div>

                                    <p className="text-slate-400 text-sm">
                                        Code Quality Score
                                    </p>

                                    <h2 className="text-5xl font-bold text-indigo-400 mt-2">

                                        {result.review.score}

                                        <span className="text-xl text-slate-500">
                                            /100
                                        </span>

                                    </h2>

                                    <div className="h-2 bg-slate-800 rounded-full mt-4 overflow-hidden">

                                        <div

                                            className="bg-indigo-500 h-full rounded-full"

                                            style={{
                                                width: `${Math.max(
                                                    0,
                                                    Math.min(
                                                        100,
                                                        result.review.score
                                                    )
                                                )}%`
                                            }}

                                        />

                                    </div>

                                </div>


                                {/* COMPLEXITY AND EXECUTION */}

                                <div className="grid grid-cols-2 gap-4">

                                    <div className="bg-slate-800/50 p-4 rounded-xl">

                                        <p className="text-sm text-slate-400">
                                            Time Complexity
                                        </p>

                                        <p className="mt-2 text-sm font-semibold text-cyan-400">

                                            {result.review.timeComplexity}

                                        </p>

                                    </div>

                                    <div className="bg-slate-800/50 p-4 rounded-xl">

                                        <p className="text-sm text-slate-400">
                                            Space Complexity
                                        </p>

                                        <p className="mt-2 text-sm font-semibold text-cyan-400">

                                            {result.review.spaceComplexity}

                                        </p>

                                    </div>

                                    <div className="bg-slate-800/50 p-4 rounded-xl">

                                        <p className="text-sm text-slate-400">
                                            Issues Found
                                        </p>

                                        <p className="text-2xl text-orange-400 mt-2 font-bold">

                                            {result.review.issues.length}

                                        </p>

                                    </div>

                                    <div className="bg-slate-800/50 p-4 rounded-xl">

                                        <p className="text-sm text-slate-400 flex items-center gap-1">

                                            <Clock size={14} />

                                            Execution Time

                                        </p>

                                        <p className="mt-2 font-semibold">

                                            {(
                                                parseFloat(result.executionTime)
                                                / 1000
                                            ).toFixed(2)} sec

                                        </p>

                                    </div>

                                </div>

                                <p className="text-slate-300 text-sm leading-relaxed">

                                    {result.review.summary}

                                </p>

                            </div>

                        ) : (

                            <div className="flex flex-col items-center justify-center min-h-[350px] text-slate-500 gap-4">

                                <Code2 size={55} />

                                <p>
                                    Submit your code to see analysis.
                                </p>

                            </div>

                        )}

                    </section>

                </div>


                {/* ================================= */}
                {/* ERROR MESSAGE                     */}
                {/* ================================= */}

                {error && (

                    <div role="alert" className="mt-6 bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl flex items-center gap-3">

                        <AlertTriangle size={20} />

                        {error}

                    </div>

                )}


                {result && (

                    <div className="mt-6 space-y-6">

                        {/* ================================= */}
                        {/* IDENTIFIED ISSUES                 */}
                        {/* ================================= */}

                        <section className="bg-[#111827] border border-slate-800 rounded-2xl p-6">

                            <h3 className="font-bold text-xl flex items-center gap-2 mb-5">

                                <Bug className="text-orange-400" />

                                Identified Issues

                            </h3>

                            {result.review.issues.length === 0 && (

                                <p className="text-green-400">

                                    No issues identified by AI.

                                </p>

                            )}

                            <div className="space-y-4">

                                {result.review.issues.map((issue, index) => (

                                    <div

                                        key={index}

                                        className="border border-slate-700 rounded-xl p-4 bg-slate-800/30"

                                    >

                                        <div className="flex items-center gap-3 mb-3">

                                            <span className={`text-xs font-bold rounded-md px-3 py-1 ${severityColor[issue.severity]}`}>

                                                {issue.severity}

                                            </span>

                                            <span className="text-sm text-slate-400">

                                                {issue.type}

                                            </span>

                                        </div>

                                        <p className="text-slate-200">

                                            {issue.description}

                                        </p>

                                        <p className="text-sm text-green-400 mt-3">

                                            Suggestion: {issue.suggestion}

                                        </p>

                                    </div>

                                ))}

                            </div>

                        </section>


                        {/* ================================= */}
                        {/* CORRECTED CODE                    */}
                        {/* ================================= */}

                        <section className="bg-[#111827] border border-slate-800 rounded-2xl overflow-hidden">

                            <div className="p-5 border-b border-slate-800 flex justify-between items-center">

                                <h3 className="font-bold text-xl text-green-400">

                                    Corrected Code

                                </h3>

                                <button

                                    onClick={copyCode}

                                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm"

                                >

                                    {copied ? (

                                        <CheckCircle2 size={16} />

                                    ) : (

                                        <Copy size={16} />

                                    )}

                                    {copied ? "Copied!" : "Copy"}

                                </button>

                            </div>

                            <pre className="p-6 bg-[#0b1120] text-sm text-green-300 overflow-x-auto">

                                <code>
                                    {result.fix.correctedCode}
                                </code>

                            </pre>

                            <div className="p-6">

                                <h4 className="font-semibold mb-4">

                                    Changes Made

                                </h4>

                                {result.fix.changes.map((change, index) => (

                                    <div

                                        key={index}

                                        className="flex items-start gap-3 mb-3 text-sm text-slate-300"

                                    >

                                        <CheckCircle2

                                            size={18}

                                            className="text-green-400 shrink-0"

                                        />

                                        {change}

                                    </div>

                                ))}

                                <p className="text-sm text-slate-400 mt-4">

                                    {result.fix.explanation}

                                </p>

                            </div>

                        </section>


                        {/* ================================= */}
                        {/* REFLECTION AND VALIDATION         */}
                        {/* ================================= */}

                        <section className="bg-[#111827] border border-slate-800 rounded-2xl p-6">

                            <h3 className="text-xl font-bold flex items-center gap-2">

                                <ShieldCheck className="text-indigo-400" />

                                AI Validation

                            </h3>

                            <div className={`mt-4 p-4 rounded-xl ${
                                result.status === "AI_REVIEW_PASSED"
                                    ? "bg-green-500/10 text-green-400"
                                    : "bg-yellow-500/10 text-yellow-400"
                            }`}>

                                {result.status === "AI_REVIEW_PASSED"

                                    ? "AI Review Passed"

                                    : "Needs Manual Review"}

                            </div>

                            {result.mode === "fast" && (

                                <p className="text-xs text-yellow-400 mt-3">

                                    Fast Review uses same-call validation.
                                    Independent verification is recommended.

                                </p>

                            )}

                            <p className="text-slate-300 text-sm mt-4 leading-relaxed">

                                {result.validation.explanation}

                            </p>

                            {result.validation.remainingIssues.map((issue, index) => (

                                <p

                                    key={index}

                                    className="text-orange-400 text-sm mt-3"

                                >

                                    Remaining issue: {issue}

                                </p>

                            ))}

                            {result.validation.introducedBugs.map((bug, index) => (

                                <p

                                    key={index}

                                    className="text-red-400 text-sm mt-3"

                                >

                                    Introduced bug: {bug}

                                </p>

                            ))}

                            <p className="mt-4 text-xs text-slate-500">

                                AI validation does not guarantee correctness.
                                Always execute tests before using generated code.

                            </p>

                        </section>

                    </div>

                )}

            </main>


            {/* ================================= */}
            {/* FOOTER                            */}
            {/* ================================= */}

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
