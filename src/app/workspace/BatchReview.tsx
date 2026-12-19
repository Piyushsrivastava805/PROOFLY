"use client";

import { useState } from "react";
import { readDocuments } from "../../lib/workspace/report";
import type { ReviewCase, WorkspaceResult } from "../../lib/workspace/types";
import EvidenceReport, { ExportButtons } from "./EvidenceReport";

export default function BatchReview({ documents, disabled }: { documents: string; disabled: boolean }) {
  const [questions, setQuestions] = useState("");
  const [reviews, setReviews] = useState<ReviewCase[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reviewDocuments, setReviewDocuments] = useState("");
  const currentReviews = reviewDocuments === documents ? reviews : [];

  async function runBatch() {
    setError("");
    setReviews([]);
    setSelected(null);
    setReviewDocuments(documents);
    try {
      const docs = readDocuments(documents);
      const list = questions.split("\n").map((q) => q.trim()).filter(Boolean);
      if (!list.length || list.length > 25) throw new Error("Enter between 1 and 25 questions, one per line.");
      setBusy(true);
      const completed: ReviewCase[] = [];
      for (const question of list) {
        const response = await fetch("/api/context-war", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ case_id: crypto.randomUUID(), question, documents: docs }),
        });
        const data: WorkspaceResult & { error?: string } = await response.json();
        if (!response.ok) throw new Error(data.error || "A batch evaluation failed.");
        completed.push({ question, result: data, documents: docs });
        setReviews([...completed]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Batch evaluation failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <summary className="cursor-pointer text-lg font-bold text-indigo-800">Batch review</summary>
      <p className="mt-2 text-sm text-slate-500">Use the records in the editor for up to 25 student questions.</p>
      <label htmlFor="batch-questions" className="mt-4 block text-sm font-semibold">One question per line</label>
      <textarea id="batch-questions" value={questions} disabled={busy || disabled} onChange={(e) => { setQuestions(e.target.value); setReviews([]); setSelected(null); }}
        placeholder={"Is Asha eligible?\nIs Rohan eligible?"}
        className="mt-2 min-h-28 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm" />
      <button type="button" disabled={busy || disabled || !questions.trim()} onClick={runBatch}
        className="mt-3 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{busy ? "Evaluating..." : "Run batch"}</button>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {!!currentReviews.length && <div className="mt-5">
        <div className="space-y-2">
          {currentReviews.map((review, index) => <button type="button" key={review.result.case_id} onClick={() => setSelected(selected === index ? null : index)}
            aria-expanded={selected === index} className="flex w-full flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 text-left text-sm hover:bg-slate-50">
            <span className="font-semibold">{review.question}</span><span className="rounded bg-indigo-50 px-2 py-1 text-xs font-bold text-indigo-700">{review.result.decision.replaceAll("_", " ")}</span>
          </button>)}
        </div>
        {selected !== null && currentReviews[selected] && <EvidenceReport review={currentReviews[selected]} />}
        <ExportButtons reviews={currentReviews} />
      </div>}
    </details>
  );
}
