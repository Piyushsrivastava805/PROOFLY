"use client";

import { useState } from "react";
import { downloadCsv, downloadPdf, evidenceDetails, reviewNote } from "../../lib/workspace/report";
import type { ReviewCase } from "../../lib/workspace/types";

export function ExportButtons({ reviews }: { reviews: ReviewCase[] }) {
  const [error, setError] = useState("");
  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => { try { downloadCsv(reviews); setError(""); } catch { setError("CSV export could not be completed."); } }}
          className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100">Download CSV</button>
        <button type="button" onClick={async () => { try { await downloadPdf(reviews); setError(""); } catch { setError("PDF export could not be completed."); } }}
          className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700">Download PDF</button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}

export default function EvidenceReport({ review }: { review: ReviewCase }) {
  const note = reviewNote(review);
  return (
    <div className="mt-6">
      {note && <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-bold">Reviewer check recommended</p>
        <p className="mt-1">{note}</p>
      </div>}
      <h4 className="font-bold">Evidence and rules</h4>
      <p className="mt-1 text-sm text-slate-500">Quotes are copied from the submitted records. Confirm their source before acting.</p>
      <div className="mt-4 space-y-3">
        {evidenceDetails(review).map((item) => (
          <article key={item.id} className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-indigo-50 px-2 py-1 text-xs font-bold text-indigo-700">{item.id}</span>
              <p className="break-all text-sm font-bold">{item.source}{item.page ? " · Page " + item.page : ""}</p>
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-500">Supporting quote</p>
            <blockquote className="mt-1 whitespace-pre-wrap break-words border-l-2 border-indigo-300 pl-3 text-sm leading-6 text-slate-700">{item.quote}</blockquote>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-500">Rule / interpretation</p>
            <p className="mt-1 text-sm text-slate-700">{item.rule}</p>
          </article>
        ))}
      </div>
      <ExportButtons reviews={[review]} />
    </div>
  );
}
