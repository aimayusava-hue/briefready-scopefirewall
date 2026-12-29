import React, { useState, useEffect, useMemo } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  CheckSquare,
  Square,
  Copy,
  Check,
  Sparkles,
  FileText,
  MessageSquare,
  Download,
  RotateCcw,
  Loader2,
  Plus,
  Trash2,
  Pencil,
  Eye,
  Edit3,
  CheckCircle2,
  ArrowUpRight,
  Zap,
} from "lucide-react";

const API_BASE = (
  import.meta.env.VITE_API_URL || "https://briefready-api-6j8c.onrender.com"
).replace(/\/+$/, "");

const SAMPLE_BRIEFS = [
  {
    label: "Bakery Website",
    text: "Hey, we need a modern website for our bakery with online orders ASAP. Keep it simple and user-friendly.",
  },
  {
    label: "Fitness Booking App",
    text: "Looking for a clean mobile app for our gym where members can book classes and pay easily. Needs to be fast and cheap, launch next month.",
  },
  {
    label: "B2B Analytics Portal",
    text: "We want something like a modern dashboard for our logistics clients to track shipments, export reports, etc. Should look sleek and work on mobile too.",
  },
];

const STORAGE_KEY = "briefready_workspace_v4";

function AnalysisSkeleton({ stepIndex }) {
  const steps = [
    "Scanning deterministic scope traps (ASAP, modern, simple)...",
    "Extracting requirements & plain-English client questions...",
    "Running Assumption Firewall substring verification...",
  ];

  return (
    <div className="rounded-2xl bg-white/95 backdrop-blur-md shadow-lg shadow-slate-900/10 ring-1 ring-white/60 overflow-hidden animate-panel-in">
      <div className="border-b border-indigo-100 bg-indigo-50/90 px-5 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs font-semibold text-indigo-900">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600 shrink-0" />
          <span>{steps[stepIndex % steps.length]}</span>
        </div>
        <span className="text-[11px] font-mono text-indigo-600 shrink-0">
          Step {(stepIndex % 3) + 1}/3
        </span>
      </div>

      <div className="border-b border-slate-100 p-5 animate-pulse">
        <div className="flex items-center justify-between mb-3">
          <div className="space-y-2">
            <div className="h-3 w-28 rounded bg-slate-200" />
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-16 rounded-lg bg-slate-200" />
              <div className="h-6 w-48 rounded-full bg-slate-100" />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="h-7 w-20 rounded-lg bg-slate-100" />
            <div className="h-7 w-16 rounded-lg bg-slate-100" />
            <div className="h-7 w-20 rounded-lg bg-slate-100" />
          </div>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-200" />
      </div>

      <div className="flex gap-4 border-b border-slate-100 px-5 py-3.5 animate-pulse">
        <div className="h-4 w-28 rounded bg-slate-200" />
        <div className="h-4 w-24 rounded bg-slate-100" />
        <div className="h-4 w-32 rounded bg-slate-100" />
      </div>

      <div className="p-5 space-y-6 animate-pulse">
        <div className="space-y-2.5">
          <div className="h-3 w-44 rounded bg-slate-200" />
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-2">
            <div className="h-4 w-3/4 rounded bg-slate-200" />
            <div className="h-5 w-44 rounded bg-slate-200/80" />
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-2">
            <div className="h-4 w-2/3 rounded bg-slate-200" />
            <div className="h-5 w-36 rounded bg-slate-200/80" />
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="h-3 w-52 rounded bg-slate-200" />
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-2.5">
            <div className="flex justify-between">
              <div className="h-4 w-1/2 rounded bg-slate-200" />
              <div className="h-5 w-20 rounded bg-slate-200" />
            </div>
            <div className="h-3 w-full rounded bg-slate-200/70" />
            <div className="h-3 w-5/6 rounded bg-slate-200/70" />
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="h-3 w-40 rounded bg-slate-200" />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="h-3.5 w-3/5 rounded bg-slate-200" />
                <div className="h-4 w-20 rounded bg-slate-200/80" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [rawText, setRawText] = useState(SAMPLE_BRIEFS[0].text);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [serverWarm, setServerWarm] = useState(false);
  const [error, setError] = useState("");
  const [sourceMode, setSourceMode] = useState("edit");
  const [activeHighlight, setActiveHighlight] = useState(null);
  const [activeTab, setActiveTab] = useState("brief");
  const [copiedType, setCopiedType] = useState("");
  const [newTask, setNewTask] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [editingItem, setEditingItem] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/health`)
      .then((res) => {
        if (res.ok) setServerWarm(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!loading) {
      setLoadingStep(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingStep((prev) => prev + 1);
    }, 2200);
    return () => clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.rawText) setRawText(parsed.rawText);
        if (parsed.analysis) {
          setAnalysis(parsed.analysis);
          setSourceMode("annotated");
        }
        if (parsed.selectedAnswers) setSelectedAnswers(parsed.selectedAnswers);
      }
    } catch {
      // Ignore corrupt storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ rawText, analysis, selectedAnswers })
      );
    } catch {
      // Ignore quota errors
    }
  }, [rawText, analysis, selectedAnswers]);

  const handleAnalyze = async (textToAnalyze = rawText) => {
    const trimmed = textToAnalyze.trim();
    if (trimmed.length < 5) {
      setError("Please enter at least a short sentence describing the client request.");
      return;
    }

    setLoading(true);
    setError("");
    setActiveHighlight(null);
    setEditingItem(null);

    try {
      const res = await fetch(`${API_BASE}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ raw_text: trimmed }),
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data = await res.json();
      setServerWarm(true);
      setAnalysis(data);
      setSelectedAnswers({});
      setSourceMode("annotated");
      setActiveTab("brief");
    } catch (err) {
      setError(
        `Could not reach the analysis server (${err.message}). Click "Run Scope Firewall" again in a moment.`
      );
    } finally {
      setLoading(false);
    }
  };

  const clarityMetrics = useMemo(() => {
    if (!analysis) return { score: 0, label: "Not Analyzed", color: "slate" };
    const confirmedCount = analysis.confirmed.length;
    const resolvedQCount = Object.keys(selectedAnswers).length;
    const unclearCount = analysis.unclear.length;
    const missingCount = analysis.missing.length;

    const positiveWeight = (confirmedCount + resolvedQCount * 1.5) * 14;
    const riskWeight = unclearCount * 9 + missingCount * 5;
    const rawScore = Math.round(
      Math.max(12, Math.min(98, 35 + positiveWeight - riskWeight))
    );

    if (rawScore >= 75) {
      return {
        score: rawScore,
        label: "Ready to Quote — Low Scope Creep Risk",
        color: "emerald",
      };
    }
    if (rawScore >= 48) {
      return {
        score: rawScore,
        label: "Moderate Clarity — Confirm Key Decisions",
        color: "amber",
      };
    }
    return {
      score: rawScore,
      label: "High Ambiguity — Do Not Quote Blindly",
      color: "rose",
    };
  }, [analysis, selectedAnswers]);

  const annotatedSegments = useMemo(() => {
    if (!analysis || !rawText) return [];
    const spans = [];

    analysis.confirmed.forEach((c, idx) => {
      if (
        typeof c.start === "number" &&
        typeof c.end === "number" &&
        c.start >= 0 &&
        c.end <= rawText.length &&
        c.start < c.end
      ) {
        spans.push({
          key: `confirmed-${idx}`,
          start: c.start,
          end: c.end,
          type: "confirmed",
          label: c.item,
        });
      }
    });

    analysis.unclear.forEach((u, idx) => {
      if (
        typeof u.start === "number" &&
        typeof u.end === "number" &&
        u.start >= 0 &&
        u.end <= rawText.length &&
        u.start < u.end
      ) {
        spans.push({
          key: `unclear-${idx}`,
          start: u.start,
          end: u.end,
          type: "unclear",
          label: u.item,
        });
      }
    });

    spans.sort((a, b) => {
      if (a.start !== b.start) return a.start - b.start;
      if (a.type === "unclear" && b.type !== "unclear") return -1;
      return 1;
    });

    const cleanSpans = [];
    let cursor = 0;
    for (const sp of spans) {
      if (sp.start >= cursor) {
        cleanSpans.push(sp);
        cursor = sp.end;
      }
    }

    const segments = [];
    let pos = 0;
    cleanSpans.forEach((sp) => {
      if (sp.start > pos) {
        segments.push({ text: rawText.slice(pos, sp.start), span: null });
      }
      segments.push({ text: rawText.slice(sp.start, sp.end), span: sp });
      pos = sp.end;
    });
    if (pos < rawText.length) {
      segments.push({ text: rawText.slice(pos), span: null });
    }
    return segments;
  }, [analysis, rawText]);

  const handleSelectQuestionOption = (qIdx, optionText) => {
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      if (next[qIdx] === optionText) {
        delete next[qIdx];
      } else {
        next[qIdx] = optionText;
      }
      return next;
    });
  };

  const saveInlineEdit = () => {
    if (!editingItem || !analysis) return;
    const trimmed = editingItem.value.trim();
    if (!trimmed) {
      setEditingItem(null);
      return;
    }

    if (editingItem.section === "confirmed") {
      const updated = [...analysis.confirmed];
      updated[editingItem.index] = {
        ...updated[editingItem.index],
        item: trimmed,
      };
      setAnalysis({ ...analysis, confirmed: updated });
    } else if (editingItem.section === "missing") {
      const updated = [...analysis.missing];
      updated[editingItem.index] = {
        ...updated[editingItem.index],
        field: trimmed,
      };
      setAnalysis({ ...analysis, missing: updated });
    }
    setEditingItem(null);
  };

  const toggleDeliverable = (id) => {
    if (!analysis) return;
    setAnalysis({
      ...analysis,
      deliverables: analysis.deliverables.map((d) =>
        d.id === id ? { ...d, done: !d.done } : d
      ),
    });
  };

  const addDeliverable = (e) => {
    e.preventDefault();
    if (!analysis || !newTask.trim()) return;
    const nextId =
      analysis.deliverables.length > 0
        ? Math.max(...analysis.deliverables.map((d) => d.id)) + 1
        : 1;
    setAnalysis({
      ...analysis,
      deliverables: [
        ...analysis.deliverables,
        { id: nextId, task: newTask.trim(), status: "To be confirmed", done: false },
      ],
    });
    setNewTask("");
  };

  const removeDeliverable = (id) => {
    if (!analysis) return;
    setAnalysis({
      ...analysis,
      deliverables: analysis.deliverables.filter((d) => d.id !== id),
    });
  };

  const copyText = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopiedType(label);
    setTimeout(() => setCopiedType(""), 2000);
  };

  const buildQuestionsMessage = () => {
    if (!analysis) return "";
    const lines = [
      "Hi! Thanks for sharing the project details. Before we lock in the timeline and quote, could you confirm a few quick points?",
      "",
    ];
    analysis.client_questions.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q.question}`);
      q.options.forEach((opt) => {
        const chosen = selectedAnswers[idx] === opt ? " ✅ [Selected]" : "";
        lines.push(`   • ${opt}${chosen}`);
      });
      lines.push("");
    });
    lines.push(
      "Once you confirm your choices, I will share the final scope and kickoff plan!"
    );
    return lines.join("\n");
  };

  const buildMarkdownBrief = () => {
    if (!analysis) return "";
    const resolvedEntries = Object.entries(selectedAnswers).map(([idx, ans]) => {
      const q = analysis.client_questions[Number(idx)];
      return `- **${q ? q.question : "Client Decision"}** → _${ans}_`;
    });

    const lines = [
      `# Project Scope Brief — Clarity Score: ${clarityMetrics.score}%`,
      "",
      "## 1. Confirmed Requirements (Quote-Verified)",
      ...analysis.confirmed.map((c) => `- **${c.item}** — _"${c.quote}"_`),
      ...(resolvedEntries.length > 0
        ? ["", "### Client-Confirmed Clarifications", ...resolvedEntries]
        : []),
      "",
      "## 2. Unclear / High-Risk Phrases",
      ...analysis.unclear.map((u) => `- **${u.item}** (_"${u.quote}"_): ${u.risk}`),
      "",
      "## 3. Missing Information (To Be Confirmed)",
      ...analysis.missing.map((m) => `- [ ] ${m.field} (${m.status})`),
      "",
      "## 4. Deliverables Checklist",
      ...analysis.deliverables.map(
        (d) => `- [${d.done ? "x" : " "}] ${d.task} **[${d.status}]**`
      ),
      "",
      "## 5. Client Clarification Questions",
      ...analysis.client_questions.flatMap((q, i) => [
        `${i + 1}. **${q.question}**`,
        ...q.options.map(
          (o) => `   - ${o}${selectedAnswers[i] === o ? " **(Selected)**" : ""}`
        ),
      ]),
    ];
    return lines.join("\n");
  };

  const gaugeStyles = {
    emerald: {
      bar: "bg-emerald-500",
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
      text: "text-emerald-600",
    },
    amber: {
      bar: "bg-amber-500",
      badge: "bg-amber-50 text-amber-800 border-amber-200",
      text: "text-amber-600",
    },
    rose: {
      bar: "bg-rose-500",
      badge: "bg-rose-50 text-rose-700 border-rose-200",
      text: "text-rose-600",
    },
    slate: {
      bar: "bg-slate-400",
      badge: "bg-slate-100 text-slate-600 border-slate-200",
      text: "text-slate-600",
    },
  }[clarityMetrics.color];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-transparent text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Sleek Obsidian Glass Header (Harmonizes with all 4 gradient colors) */}
      <header className="sticky top-0 z-20 border-b border-white/15 bg-slate-950/85 backdrop-blur-xl text-white shadow-lg shadow-slate-950/20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20 shadow-inner">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-white">
                  BriefReady
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-100">
                  <Zap className="h-3 w-3 text-amber-300" />
                  Assumption Firewall
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[10px] font-medium text-slate-300">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      serverWarm
                        ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                        : "bg-amber-400 animate-pulse"
                    }`}
                  />
                  {serverWarm ? "Engine Ready" : "Warming Engine..."}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Quote-verified scope clarity before you quote or write code
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {analysis && !loading && (
              <>
                <button
                  onClick={() => copyText(buildQuestionsMessage(), "questions")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 transition cursor-pointer"
                >
                  {copiedType === "questions" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <MessageSquare className="h-3.5 w-3.5 text-slate-200" />
                  )}
                  {copiedType === "questions"
                    ? "Copied Questions!"
                    : "Copy Client Questions"}
                </button>
                <button
                  onClick={() => copyText(buildMarkdownBrief(), "markdown")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm hover:bg-slate-100 transition cursor-pointer"
                >
                  {copiedType === "markdown" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  {copiedType === "markdown"
                    ? "Copied Markdown!"
                    : "Export Brief (.md)"}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main 2-Column Workspace */}
      <main className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-2xl bg-white/95 backdrop-blur-md p-5 shadow-lg shadow-slate-900/10 ring-1 ring-white/60 transition-all">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-600 text-[11px] font-bold text-white">
                  1
                </span>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Client Request Source
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                {analysis && !loading && (
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                    <button
                      onClick={() => setSourceMode("annotated")}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition cursor-pointer ${
                        sourceMode === "annotated"
                          ? "bg-white text-slate-900 shadow-2xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <Eye className="h-3 w-3 text-indigo-600" />
                      Annotated
                    </button>
                    <button
                      onClick={() => {
                        setSourceMode("edit");
                        setActiveHighlight(null);
                      }}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition cursor-pointer ${
                        sourceMode === "edit"
                          ? "bg-white text-slate-900 shadow-2xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <Edit3 className="h-3 w-3" />
                      Edit
                    </button>
                  </div>
                )}

                <button
                  onClick={() => {
                    setRawText("");
                    setAnalysis(null);
                    setSelectedAnswers({});
                    setActiveHighlight(null);
                    setSourceMode("edit");
                    localStorage.removeItem(STORAGE_KEY);
                  }}
                  className="inline-flex items-center gap-1 rounded-md p-1.5 text-xs text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
                  title="Reset workspace"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Quick Sample Chips */}
            <div className="mb-3 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-400 mr-0.5">
                Samples:
              </span>
              {SAMPLE_BRIEFS.map((sample) => (
                <button
                  key={sample.label}
                  disabled={loading}
                  onClick={() => {
                    setRawText(sample.text);
                    handleAnalyze(sample.text);
                  }}
                  className="rounded-full border border-slate-200 bg-slate-50/90 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50 transition cursor-pointer"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {/* Editor OR Always-On Multi-Highlight Annotated View */}
            {sourceMode === "annotated" && analysis && !loading ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 animate-panel-in">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2 text-[11px]">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Verified Fact
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      Vague Trap
                    </span>
                  </div>
                  {activeHighlight && (
                    <span className="font-mono text-[10px] text-slate-500">
                      chars {activeHighlight.start}–{activeHighlight.end}
                    </span>
                  )}
                </div>

                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-800">
                  {annotatedSegments.map((seg, i) => {
                    if (!seg.span) return <span key={i}>{seg.text}</span>;
                    const isSelected =
                      activeHighlight && activeHighlight.key === seg.span.key;
                    const isConfirmed = seg.span.type === "confirmed";

                    return (
                      <mark
                        key={i}
                        onMouseEnter={() => setActiveHighlight(seg.span)}
                        onClick={() => {
                          setActiveHighlight(seg.span);
                          setActiveTab("brief");
                        }}
                        title={seg.span.label}
                        className={`cursor-pointer rounded px-1 py-0.5 font-medium transition-all ${
                          isConfirmed
                            ? isSelected
                              ? "bg-emerald-300 text-emerald-950 ring-2 ring-emerald-600"
                              : "bg-emerald-100 text-emerald-950 border-b-2 border-emerald-500 hover:bg-emerald-200"
                            : isSelected
                            ? "bg-amber-300 text-amber-950 ring-2 ring-amber-600"
                            : "bg-amber-100 text-amber-950 border-b-2 border-amber-500 hover:bg-amber-200"
                        }`}
                      >
                        {seg.text}
                      </mark>
                    );
                  })}
                </p>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Hover or click any highlighted phrase</span>
                  <button
                    onClick={() => setSourceMode("edit")}
                    className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    Edit raw text →
                  </button>
                </div>
              </div>
            ) : (
              <textarea
                rows={6}
                value={rawText}
                onChange={(e) => {
                  setRawText(e.target.value);
                  setActiveHighlight(null);
                }}
                placeholder="Paste a vague client WhatsApp message, email, or Upwork post here..."
                className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
              />
            )}

            {error && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              onClick={() => handleAnalyze(rawText)}
              disabled={loading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-70 transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing & Verifying Quotes...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Run Scope Firewall
                </>
              )}
            </button>
          </div>

          {/* Guardrail Explanation Card */}
          <div className="rounded-2xl bg-white/95 backdrop-blur-md p-4 text-xs leading-relaxed text-slate-600 shadow-lg shadow-slate-900/10 ring-1 ring-white/60">
            <div className="mb-1.5 flex items-center gap-1.5 font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-indigo-600" />
              How the Assumption Firewall Works
            </div>
            <ul className="space-y-1.5 pl-5 list-disc">
              <li>
                <strong>Zero-Hallucination Substring Check:</strong> Every{" "}
                <span className="font-semibold text-emerald-700">Confirmed</span>{" "}
                item is verified character-by-character against the raw text.
              </li>
              <li>
                <strong>Interactive Resolution:</strong> Pick answers in{" "}
                <strong>Client Questions</strong> to watch your{" "}
                <strong>Scope Clarity Score</strong> climb in real time.
              </li>
            </ul>
          </div>
        </section>

        {/* RIGHT COLUMN */}
        <section className="lg:col-span-7">
          {loading ? (
            <AnalysisSkeleton stepIndex={loadingStep} />
          ) : !analysis ? (
            <div className="flex h-full min-h-[450px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/70 bg-white/90 backdrop-blur-md p-8 text-center shadow-lg shadow-slate-900/10 animate-panel-in">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                Ready to Audit Client Scope
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-slate-600">
                Click <strong>Run Scope Firewall</strong> on the sample client message
                or paste your own to isolate verified facts from dangerous
                assumptions.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-white/95 backdrop-blur-md shadow-lg shadow-slate-900/10 ring-1 ring-white/60 overflow-hidden animate-panel-in">
              {/* Dynamic Scope Clarity Score Header */}
              <div className="border-b border-slate-200 bg-gradient-to-r from-white via-white to-indigo-50/40 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Scope Clarity Score
                    </span>
                    <div className="flex items-baseline gap-2.5">
                      <span className={`text-3xl font-extrabold ${gaugeStyles.text}`}>
                        {clarityMetrics.score}%
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${gaugeStyles.badge}`}
                      >
                        {clarityMetrics.label}
                      </span>
                    </div>
                  </div>

                  {/* Quick Count Pills */}
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                      {analysis.confirmed.length + Object.keys(selectedAnswers).length}{" "}
                      Confirmed
                    </span>
                    <span className="rounded-lg bg-amber-50 px-2.5 py-1 font-semibold text-amber-700 ring-1 ring-amber-200/80">
                      {analysis.unclear.length} Traps
                    </span>
                    <span className="rounded-lg bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 ring-1 ring-rose-200/80">
                      {analysis.missing.length} Missing
                    </span>
                  </div>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${gaugeStyles.bar}`}
                    style={{ width: `${clarityMetrics.score}%` }}
                  />
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-slate-200 px-5 pt-1 gap-2 bg-white overflow-x-auto">
                <button
                  onClick={() => setActiveTab("brief")}
                  className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-3 text-sm font-semibold transition cursor-pointer ${
                    activeTab === "brief"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  Structured Brief
                </button>
                <button
                  onClick={() => setActiveTab("deliverables")}
                  className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-3 text-sm font-semibold transition cursor-pointer ${
                    activeTab === "deliverables"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <CheckSquare className="h-4 w-4" />
                  Deliverables ({analysis.deliverables.length})
                </button>
                <button
                  onClick={() => setActiveTab("questions")}
                  className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-3 text-sm font-semibold transition cursor-pointer ${
                    activeTab === "questions"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <MessageSquare className="h-4 w-4" />
                  Client Questions ({analysis.client_questions.length})
                  {Object.keys(selectedAnswers).length > 0 && (
                    <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      {Object.keys(selectedAnswers).length} answered
                    </span>
                  )}
                </button>
              </div>

              {/* TAB 1: STRUCTURED BRIEF */}
              {activeTab === "brief" && (
                <div className="p-5 space-y-6 animate-panel-in">
                  <div>
                    <div className="mb-2.5 flex items-center justify-between">
                      <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                        <ShieldCheck className="h-4 w-4" />
                        Confirmed Requirements (Quote-Verified)
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        Click pencil to edit
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {analysis.confirmed.map((c, idx) => {
                        const cardKey = `confirmed-${idx}`;
                        const isHighlighted =
                          activeHighlight && activeHighlight.key === cardKey;
                        const isEditing =
                          editingItem &&
                          editingItem.section === "confirmed" &&
                          editingItem.index === idx;

                        return (
                          <div
                            key={idx}
                            onMouseEnter={() => {
                              setSourceMode("annotated");
                              setActiveHighlight({
                                key: cardKey,
                                start: c.start,
                                end: c.end,
                                type: "confirmed",
                              });
                            }}
                            className={`group rounded-xl border p-3.5 transition-all ${
                              isHighlighted
                                ? "border-emerald-500 bg-emerald-50/80 shadow-xs ring-2 ring-emerald-500/20"
                                : "border-emerald-200 bg-emerald-50/30 hover:border-emerald-300 hover:bg-emerald-50/60"
                            }`}
                          >
                            {isEditing ? (
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  autoFocus
                                  value={editingItem.value}
                                  onChange={(e) =>
                                    setEditingItem({
                                      ...editingItem,
                                      value: e.target.value,
                                    })
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") saveInlineEdit();
                                    if (e.key === "Escape") setEditingItem(null);
                                  }}
                                  className="flex-1 rounded-lg border border-emerald-400 bg-white px-2.5 py-1 text-sm text-slate-900 focus:outline-none"
                                />
                                <button
                                  onClick={saveInlineEdit}
                                  className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                                >
                                  Save
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-start justify-between gap-2">
                                <div className="text-sm font-semibold text-slate-800">
                                  {c.item}
                                </div>
                                <button
                                  onClick={() =>
                                    setEditingItem({
                                      section: "confirmed",
                                      index: idx,
                                      value: c.item,
                                    })
                                  }
                                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-emerald-700 transition cursor-pointer"
                                  title="Edit requirement"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}

                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100/80 px-2 py-0.5 text-xs font-mono text-emerald-900">
                                &ldquo;{c.quote}&rdquo;
                              </span>
                              <span className="font-mono text-[10px] text-emerald-700/70">
                                [chars {c.start}–{c.end}]
                              </span>
                            </div>
                          </div>
                        );
                      })}

                      {Object.entries(selectedAnswers).map(([qIdx, ans]) => {
                        const q = analysis.client_questions[Number(qIdx)];
                        return (
                          <div
                            key={`resolved-${qIdx}`}
                            className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-indigo-900">
                                {q ? q.question : "Client Clarification"}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                                <CheckCircle2 className="h-3 w-3" />
                                Client Selected
                              </span>
                            </div>
                            <div className="mt-1 text-sm font-bold text-indigo-950">
                              {ans}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Unclear / Traps Section */}
                  <div>
                    <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
                      <AlertTriangle className="h-4 w-4" />
                      Unclear / Subjective Traps (Needs Definition)
                    </h3>
                    <div className="space-y-2.5">
                      {analysis.unclear.map((u, idx) => {
                        const cardKey = `unclear-${idx}`;
                        const isHighlighted =
                          activeHighlight && activeHighlight.key === cardKey;

                        return (
                          <div
                            key={idx}
                            onMouseEnter={() => {
                              setSourceMode("annotated");
                              setActiveHighlight({
                                key: cardKey,
                                start: u.start,
                                end: u.end,
                                type: "unclear",
                              });
                            }}
                            className={`rounded-xl border p-3.5 transition-all ${
                              isHighlighted
                                ? "border-amber-500 bg-amber-50/80 shadow-xs ring-2 ring-amber-500/20"
                                : "border-amber-200 bg-amber-50/30 hover:border-amber-300 hover:bg-amber-50/60"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-slate-800">
                                {u.item}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className="rounded-md bg-amber-100/90 px-2 py-0.5 text-xs font-mono text-amber-950">
                                  &ldquo;{u.quote}&rdquo;
                                </span>
                                <span className="font-mono text-[10px] text-amber-700/70">
                                  [{u.start}–{u.end}]
                                </span>
                              </div>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                              {u.risk}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Missing Section */}
                  <div>
                    <div className="mb-2.5 flex items-center justify-between">
                      <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700">
                        <HelpCircle className="h-4 w-4" />
                        Missing Details (Do Not Assume)
                      </h3>
                      <button
                        onClick={() => setActiveTab("questions")}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                      >
                        Resolve via Questions <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {analysis.missing.map((m, idx) => {
                        const isEditing =
                          editingItem &&
                          editingItem.section === "missing" &&
                          editingItem.index === idx;

                        return (
                          <div
                            key={idx}
                            className="group flex items-start justify-between gap-2 rounded-xl border border-rose-200/80 bg-rose-50/30 p-3 text-xs hover:border-rose-300 transition"
                          >
                            {isEditing ? (
                              <div className="flex w-full gap-1.5">
                                <input
                                  type="text"
                                  autoFocus
                                  value={editingItem.value}
                                  onChange={(e) =>
                                    setEditingItem({
                                      ...editingItem,
                                      value: e.target.value,
                                    })
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") saveInlineEdit();
                                    if (e.key === "Escape") setEditingItem(null);
                                  }}
                                  className="flex-1 rounded border border-rose-400 bg-white px-2 py-0.5 text-xs text-slate-900 focus:outline-none"
                                />
                                <button
                                  onClick={saveInlineEdit}
                                  className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white"
                                >
                                  Save
                                </button>
                              </div>
                            ) : (
                              <>
                                <span className="font-medium text-slate-700">
                                  {m.field}
                                </span>
                                <div className="flex shrink-0 items-center gap-1">
                                  <button
                                    onClick={() =>
                                      setEditingItem({
                                        section: "missing",
                                        index: idx,
                                        value: m.field,
                                      })
                                    }
                                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-700 cursor-pointer"
                                    title="Edit item"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                  <span className="rounded-md bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-800">
                                    {m.status}
                                  </span>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: DELIVERABLES CHECKLIST */}
              {activeTab === "deliverables" && (
                <div className="p-5 animate-panel-in">
                  <form onSubmit={addDeliverable} className="mb-4 flex gap-2">
                    <input
                      type="text"
                      value={newTask}
                      onChange={(e) => setNewTask(e.target.value)}
                      placeholder="Add a custom deliverable task..."
                      className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" /> Add
                    </button>
                  </form>

                  <div className="space-y-2">
                    {analysis.deliverables.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 hover:bg-slate-50 transition"
                      >
                        <button
                          onClick={() => toggleDeliverable(item.id)}
                          className="flex flex-1 items-center gap-3 text-left cursor-pointer"
                        >
                          {item.done ? (
                            <CheckSquare className="h-5 w-5 shrink-0 text-emerald-600" />
                          ) : (
                            <Square className="h-5 w-5 shrink-0 text-slate-400" />
                          )}
                          <span
                            className={`text-sm ${
                              item.done
                                ? "line-through text-slate-400"
                                : "font-medium text-slate-800"
                            }`}
                          >
                            {item.task}
                          </span>
                        </button>

                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              item.status === "Confirmed"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {item.status}
                          </span>
                          <button
                            onClick={() => removeDeliverable(item.id)}
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Remove task"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: INTERACTIVE CLIENT QUESTIONS */}
              {activeTab === "questions" && (
                <div className="p-5 space-y-4 animate-panel-in">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-3.5">
                    <p className="text-xs text-indigo-950">
                      <strong>Simulate or record client choices:</strong> Click an
                      option below to boost your{" "}
                      <strong>Scope Clarity Score</strong> and lock it into the
                      brief.
                    </p>
                    <button
                      onClick={() => copyText(buildQuestionsMessage(), "tab_q")}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      {copiedType === "tab_q" ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedType === "tab_q" ? "Copied!" : "Copy Message"}
                    </button>
                  </div>

                  {analysis.client_questions.map((q, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-bold text-slate-900">
                          {idx + 1}. {q.question}
                        </div>
                        {selectedAnswers[idx] && (
                          <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            Confirmed
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {q.options.map((opt, oIdx) => {
                          const isChosen = selectedAnswers[idx] === opt;
                          return (
                            <button
                              key={oIdx}
                              onClick={() =>
                                handleSelectQuestionOption(idx, opt)
                              }
                              className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition cursor-pointer ${
                                isChosen
                                  ? "border-indigo-600 bg-indigo-600 text-white shadow-2xs"
                                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}