"use client";

import { useState } from "react";
import { extractPdf, makePdfRecords } from "../../lib/workspace/pdf";
import type { WorkspaceDocument } from "../../lib/workspace/types";

export default function PdfImport({ value, onChange, onBusyChange, disabled }: {
  value: string;
  onChange: (value: string) => void;
  onBusyChange: (busy: boolean) => void;
  disabled: boolean;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function importFile(file?: File) {
    if (!file) return;
    setMessage("");
    setBusy(true);
    onBusyChange(true);
    try {
      const parsed: unknown = JSON.parse(value);
      if (!Array.isArray(parsed) || !parsed.every((doc) => doc && typeof doc.id === "string" && typeof doc.text === "string")) {
        throw new Error("Fix the current JSON before importing a PDF.");
      }
      const existing: WorkspaceDocument[] = parsed.filter((doc) => doc.text.trim());
      const pages = await extractPdf(file);
      const added = makePdfRecords(file.name, pages, existing);
      onChange(JSON.stringify([...existing, ...added], null, 2));
      setMessage("Imported " + added.length + " text page(s) from " + file.name + ". Review the extracted records below.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not read this PDF.");
    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  }

  return (
    <div className="mb-5 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
      <label className="inline-flex cursor-pointer items-center rounded-lg bg-indigo-700 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-800">
        {busy ? "Reading PDF..." : "Upload PDF"}
        <input type="file" accept=".pdf,application/pdf" className="sr-only" disabled={disabled || busy}
          onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; void importFile(file); }} />
      </label>
      <p className="mt-2 text-xs leading-5 text-indigo-900">Text is extracted in your browser. Review and split pages containing multiple records before analysis. Scans need OCR first. Up to 20 MB and 100 pages.</p>
      {message && <p role="status" className="mt-2 break-words text-sm font-medium text-indigo-900">{message}</p>}
    </div>
  );
}
