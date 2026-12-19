"use client";

import { useState } from "react";

type Document = { id: string; text: string; sourceName?: string; page?: number };

export default function DocumentEditor({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  const [mode, setMode] = useState<"cards" | "json">("cards");
  const [error, setError] = useState("");

  function readRows(): Document[] | null {
    try {
      const parsed: unknown = JSON.parse(value);
      if (!Array.isArray(parsed) || !parsed.every((row) =>
        row && typeof row === "object" && typeof row.id === "string" && typeof row.text === "string"
      )) return null;
      return parsed as Document[];
    } catch {
      return null;
    }
  }

  const rows = readRows();
  function update(next: Document[]) {
    onChange(JSON.stringify(next, null, 2));
  }
  function changeMode(next: "cards" | "json") {
    if (next === "cards" && !rows) {
      setError("Enter a JSON array of records with string id and text fields first.");
      return;
    }
    setError("");
    setMode(next);
  }
  function addRecord() {
    const current = rows ?? [];
    let number = 1;
    while (current.some((row) => row.id === "D" + number)) number++;
    update([...current, { id: "D" + number, text: "" }]);
  }

  return (
    <div>
      <div className="mb-4 inline-flex rounded-xl bg-slate-100 p-1" aria-label="Document input format">
        {(["cards", "json"] as const).map((item) => (
          <button key={item} type="button" disabled={disabled} aria-pressed={mode === item}
            onClick={() => changeMode(item)}
            className={"rounded-lg px-4 py-2 text-xs font-bold " + (mode === item ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600")}>
            {item === "cards" ? "Record cards" : "JSON"}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      {mode === "json" ? (
        <textarea id="documents" value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}
          spellCheck={false} aria-label="Documents as JSON"
          className="min-h-72 w-full resize-y rounded-xl bg-slate-950 p-5 font-mono text-sm leading-6 text-emerald-300 outline-none focus:ring-2 focus:ring-indigo-500" />
      ) : (
        <div className="space-y-3">
          {(rows ?? []).map((row, index) => (
            <div key={index} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-600">
                  Record ID
                  <input value={row.id} disabled={disabled} aria-label={"Record " + (index + 1) + " ID"}
                    onChange={(event) => update((rows ?? []).map((item, i) => i === index ? { ...item, id: event.target.value } : item))}
                    className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-slate-900" />
                </label>
                <button type="button" disabled={disabled} onClick={() => { const current = rows ?? []; let n = 1; while (current.some((item) => item.id === "D" + n)) n++; update([...current, { ...row, id: "D" + n, text: "" }]); }} className="ml-auto text-xs font-semibold text-indigo-700 hover:underline">Add from page</button>
                <button type="button" disabled={disabled} onClick={() => update((rows ?? []).filter((_, i) => i !== index))}
                  className="text-xs font-semibold text-red-700 hover:underline">Remove</button>
              </div>
              {row.sourceName && <p className="mb-2 break-words text-xs text-slate-500">{row.sourceName}{row.page ? " · Page " + row.page : ""}</p>}
              <textarea value={row.text} disabled={disabled} aria-label={"Record " + (index + 1) + " text"}
                placeholder="Enter a policy or student record..."
                onChange={(event) => update((rows ?? []).map((item, i) => i === index ? { ...item, text: event.target.value } : item))}
                className="min-h-20 w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm outline-none focus:border-indigo-500" />
            </div>
          ))}
          <button type="button" disabled={disabled} onClick={addRecord}
            className="w-full rounded-xl border border-dashed border-indigo-300 px-4 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-50">
            + Add record
          </button>
        </div>
      )}
    </div>
  );
}
