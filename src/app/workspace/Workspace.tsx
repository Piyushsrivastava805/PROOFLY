"use client";

import { useState } from "react";
import Link from "next/link";
import DocumentEditor from "./DocumentEditor";

const demoDocuments = [
  { id: "D1", text: "Final policy: minimum CGPA 7.0 and zero active backlogs." },
  { id: "D2", text: "Draft policy: minimum CGPA 7.5." },
  { id: "D3", text: "Asha CGPA is 7.2." },
  { id: "D5", text: "Asha has zero active backlogs." },
];


const scenarios = [
  { name: "Final policy vs draft", question: "Is Asha eligible?", documents: demoDocuments },
  { name: "Proven disqualifier", question: "Is Rohan eligible?", documents: [
    { id: "D1", text: "Final policy: minimum CGPA 7.0 and zero active backlogs." },
    { id: "D3", text: "Rohan CGPA is 6.8." },
    { id: "D5", text: "Rohan has zero active backlogs." },
  ] },
  { name: "Missing record", question: "Is Meera eligible?", documents: [
    { id: "D1", text: "Final policy: minimum CGPA 7.0 and zero active backlogs." },
    { id: "D3", text: "Meera CGPA is 7.2." },
    { id: "D6", text: "Exam cell: Meera active backlog result pending." },
  ] },
  { name: "Conflicting records", question: "Is Kabir eligible?", documents: [
    { id: "D1", text: "Final policy: minimum CGPA 7.0." },
    { id: "D3", text: "Official transcript, Kabir: CGPA 7.2." },
    { id: "D4", text: "Official record, Kabir: CGPA 6.8." },
  ] },
  { name: "Official correction", question: "Is Isha eligible?", documents: [
    { id: "D1", text: "Final policy: minimum CGPA 7.0." },
    { id: "D3", text: "Isha CGPA is 6.8." },
    { id: "D4", text: "Official correction notice replaces D3. Isha CGPA is 7.2." },
  ] },
  { name: "At the cutoff", question: "Does Neha qualify?", documents: [
    { id: "D1", text: "Final policy: minimum CGPA 7.0 and zero active backlogs." },
    { id: "D2", text: "Official transcript, Neha: CGPA 7.0." },
    { id: "D3", text: "Exam cell record, Neha: no active backlogs." },
  ] },
  { name: "Active backlog", question: "Does Arjun qualify?", documents: [
    { id: "D1", text: "Final policy: minimum CGPA 7.0 and zero active backlogs." },
    { id: "D2", text: "Official transcript, Arjun: CGPA 8.1." },
    { id: "D3", text: "Exam cell record, Arjun: 1 active backlog." },
  ] },
  { name: "Misleading message", question: "Does Sana qualify?", documents: [
    { id: "D1", text: "Final policy: minimum CGPA 7.0 and zero active backlogs." },
    { id: "D2", text: "Official transcript, Sana: CGPA 7.4." },
    { id: "D3", text: "Exam cell record, Sana: no active backlogs." },
    { id: "D4", text: "Message from a senior: Sana CGPA is 6.0." },
  ] },
];

export default function Workspace({ initialDemo }: { initialDemo: boolean }) {
  const [scenario, setScenario] = useState(initialDemo ? 0 : -1);
  const [submittedDocuments, setSubmittedDocuments] = useState<{ id: string; text?: string }[]>([]);
  const [question, setQuestion] = useState(initialDemo ? scenarios[0].question : "");
  const [documents, setDocuments] = useState(
    JSON.stringify(initialDemo ? demoDocuments : [{ id: "D1", text: "" }], null, 2)
  );
  const [result, setResult] = useState<{
    case_id: string;
    decision: string;
    evidence: string[];
  } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  async function copyResult() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Copy unavailable");
    }
  }

  async function analyze() {
    setError("");
    setCopyStatus("");
    setResult(null);

    let parsedDocuments;

    try {
      parsedDocuments = JSON.parse(documents);

      if (!Array.isArray(parsedDocuments) || parsedDocuments.length === 0 || !parsedDocuments.every((doc) => doc && typeof doc.id === "string" && doc.id.trim() && typeof doc.text === "string" && doc.text.trim())) {
        throw new Error("Add at least one record with an ID and text.");
      }
      if (new Set(parsedDocuments.map((doc) => doc.id)).size !== parsedDocuments.length) {
        throw new Error("Record IDs must be unique.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId: crypto.randomUUID(),
          question,
          documents: parsedDocuments,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed.");
      }

      setSubmittedDocuments(parsedDocuments);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const decisionStyles: Record<string, string> = {
    eligible: "text-emerald-700 bg-emerald-50 border-emerald-200",
    ineligible: "text-red-700 bg-red-50 border-red-200",
    insufficient_info: "text-amber-700 bg-amber-50 border-amber-200",
  };

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
              P
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">PROOFLY</h1>
              <p className="text-xs text-slate-500">Evidence-based decisions</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm font-semibold">
            <Link href="/" className="text-slate-600 hover:text-indigo-700">Home</Link>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs text-indigo-700">Workspace</span>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-6 py-12">
        <section className="mb-10 grid items-center gap-8 md:grid-cols-[1fr_340px]">
          <div>
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
            Evaluation workspace
          </p>
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Decisions backed by <span className="text-indigo-600">evidence.</span>
          </h2>
          <p className="mt-4 max-w-2xl leading-7 text-slate-500">
            Evaluate eligibility using verified documents, policy precedence,
            and transparent evidence selection. No guesswork. Just proof.
          </p>
          </div>

          <div aria-hidden="true" className="hidden overflow-hidden rounded-2xl border border-indigo-200 bg-indigo-950 p-4 text-white shadow-lg shadow-indigo-200/60 md:block">
            <div className="flex items-center justify-between px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-200">
              <span>Evidence workflow</span>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </div>
            <svg viewBox="0 0 340 108" className="mt-3 w-full" fill="none">
              <path d="M94 54H140M200 54H247" stroke="#a5b4fc" strokeWidth="2" strokeDasharray="4 4" />
              <rect x="13" y="19" width="67" height="70" rx="10" fill="#312e81" stroke="#818cf8" />
              <rect x="23" y="13" width="67" height="70" rx="10" fill="#4338ca" stroke="#a5b4fc" />
              <path d="M36 33H76M36 44H76M36 55H63" stroke="#c7d2fe" strokeWidth="3" strokeLinecap="round" />
              <rect x="137" y="25" width="66" height="58" rx="15" fill="#4f46e5" stroke="#a5b4fc" />
              <path d="M154 54H186M160 43L154 54L160 65M180 43L186 54L180 65" stroke="#e0e7ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="248" y="25" width="76" height="58" rx="15" fill="#064e3b" stroke="#34d399" />
              <path d="M268 54L280 65L304 41" stroke="#6ee7b7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="flex justify-between px-2 text-xs font-semibold text-indigo-200">
              <span>Records</span><span>Evaluate</span><span>Decision</span>
            </div>
          </div>
        </section>

        <div className="grid gap-7 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">New evaluation</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Provide a question and supporting documents.
                </p>
              </div>
              <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-600">
                ANALYSIS
              </span>
            </div>

            <label htmlFor="question" className="mb-2 block text-sm font-semibold">
              Evaluation question
            </label>
            <input
              id="question"
              value={question}
              disabled={loading}
              onChange={(e) => { setQuestion(e.target.value); setResult(null); setScenario(-1); }}
              placeholder="Does this student qualify?"
              className="mb-6 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold">Evidence documents</span>
              <select
                aria-label="Choose a demo scenario"
                value={scenario}
                disabled={loading}
                onChange={(event) => {
                  const index = Number(event.target.value);
                  setScenario(index);
                  setQuestion(scenarios[index].question);
                  setDocuments(JSON.stringify(scenarios[index].documents, null, 2));
                  setResult(null);
                  setError("");
                }}
                className="max-w-48 rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-2 text-xs font-semibold text-indigo-700"
              >
                <option value={-1} disabled>Choose a demo</option>
                {scenarios.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}
              </select>
            </div>

            <DocumentEditor value={documents} disabled={loading} onChange={(value) => { setDocuments(value); setResult(null); setScenario(-1); }} />

            <p className="mt-2 text-xs text-slate-400">
              Each record needs a unique ID and text. Use JSON for bulk input.
            </p>

            {error && (
              <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              onClick={analyze}
              disabled={loading || !question.trim()}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-4 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Analyzing evidence..." : "Analyze eligibility →"}
            </button>
          </section>

          <section className="flex flex-col gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <h3 className="text-lg font-bold">Decision report</h3>
              <p className="mt-1 text-sm text-slate-500">
                Your evaluation results will appear here.
              </p>

              {!result && !loading && (
                <div className="mt-8 rounded-xl border border-dashed border-slate-300 px-5 py-14 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-2xl">
                    ◈
                  </div>
                  <p className="font-semibold text-slate-700">
                    Awaiting analysis
                  </p>
                  <p className="mt-2 text-sm text-slate-400">
                    Submit your documents to generate a decision.
                  </p>
                </div>
              )}

              {loading && (
                <div className="py-20 text-center text-indigo-600">
                  <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                  <p className="font-semibold">Evaluating evidence...</p>
                </div>
              )}

              {result && (
                <div className="mt-7" aria-live="polite">
                  <div className={`rounded-xl border p-5 ${decisionStyles[result.decision] || ""}`}>
                    <p className="text-xs font-bold uppercase tracking-widest">
                      Final decision
                    </p>
                    <h4 className="mt-2 break-words text-2xl font-extrabold uppercase">
                      {result.decision.replaceAll("_", " ")}
                    </h4>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    {result.decision === "eligible" ? "The cited records satisfy the evaluated policy requirements." : result.decision === "ineligible" ? "A cited record proves a disqualifying condition." : "The available records do not resolve every required condition."}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="break-all text-xs text-slate-500">Case {result.case_id}</p>
                    <button type="button" onClick={copyResult} className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100">Copy JSON</button>
                    {copyStatus && <span className="text-xs text-slate-600">{copyStatus}</span>}
                  </div>
                  <div className="mt-7">
                    <h4 className="font-bold">Selected evidence <span className="text-sm font-medium text-slate-500">({result.evidence.length})</span></h4>
                    <p className="mt-1 text-sm text-slate-500">
                      Documents supporting this decision.
                    </p>

                    <div className="mt-4 space-y-3">
                      {result.evidence.map((id) => (
                        <div
                          key={id}
                          className="flex items-center gap-3 rounded-xl border border-slate-200 p-4"
                        >
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600">
                            ✓
                          </span>
                          <div>
                            <p className="font-bold">{id}</p>
                            <p className="mt-1 break-words text-sm text-slate-600">
                              {submittedDocuments.find((doc) => doc.id === id)?.text || "Selected supporting document"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-indigo-950 p-7 text-white">
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-300">
                Our principle
              </p>
              <h3 className="mt-3 text-2xl font-bold leading-snug">
                Every decision should have proof.
              </h3>
              <p className="mt-3 text-sm leading-6 text-indigo-200">
                Final policies take priority. Official corrections matter.
                Conflicting evidence deserves careful evaluation.
              </p>
            </div>
          </section>
        </div>

        <footer className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          PROOFLY © 2026 · Built for Klymb Vibe Code Hackathon
        </footer>
      </div>
    </main>
  );
}
