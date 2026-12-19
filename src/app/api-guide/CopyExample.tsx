"use client";

import { useState } from "react";

export default function CopyExample({ title, code }: { title: string; code: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try { await navigator.clipboard.writeText(code); setStatus("Copied"); }
    catch { setStatus("Copy unavailable"); }
  }
  return <section className="min-w-0 overflow-hidden rounded-2xl bg-slate-950 text-slate-100 shadow-lg">
    <div className="flex items-center justify-between gap-2 border-b border-slate-700 px-5 py-3">
      <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-300">{title}</h2>
      <button type="button" onClick={copy} className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-bold hover:bg-slate-700">{status || "Copy"}</button>
    </div>
    <pre className="overflow-x-auto p-5 text-sm leading-6"><code>{code}</code></pre>
    <span className="sr-only" role="status">{status}</span>
  </section>;
}
