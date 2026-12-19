import type { WorkspaceDocument } from "./types";

export type ExtractedPage = { page: number; text: string };

// PDF text stays in the browser until the reviewer runs an evaluation.
export async function extractPdf(file: File): Promise<ExtractedPage[]> {
  if (file.size > 20 * 1024 * 1024) throw new Error("Please choose a PDF smaller than 20 MB.");
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  try {
    const pdf = await task.promise;
    if (pdf.numPages > 100) throw new Error("Please choose a PDF with 100 pages or fewer.");
    const pages: ExtractedPage[] = [];
    for (let page = 1; page <= pdf.numPages; page++) {
      const content = await (await pdf.getPage(page)).getTextContent();
      const text = content.items.map((item) => "str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "").join("").trim();
      if (text) pages.push({ page, text });
    }
    if (!pages.length) throw new Error("No selectable text found. Scanned PDFs need OCR before import.");
    return pages;
  } finally {
    await task.destroy();
  }
}

export function makePdfRecords(name: string, pages: ExtractedPage[], existing: WorkspaceDocument[]): WorkspaceDocument[] {
  const used = new Set(existing.map((doc) => doc.id));
  let next = 1;
  return pages.map(({ page, text }) => {
    while (used.has(`D${next}`)) next++;
    const id = `D${next++}`;
    used.add(id);
    return { id, text, sourceName: name, page };
  });
}
