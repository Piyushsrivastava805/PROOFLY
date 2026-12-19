import { describeRecord, describeReview } from "../context-war/engine";
import type { EvidenceDetail, ReviewCase, WorkspaceDocument } from "./types";

export function evidenceDetails(review: ReviewCase): EvidenceDetail[] {
  const selected = review.result.evidence.flatMap((id) => {
    const doc = review.documents.find((item) => item.id === id);
    return doc ? [doc] : [];
  });
  return selected.map((doc) => ({
    id: doc.id,
    source: doc.sourceName || "Manual record " + doc.id,
    page: doc.page,
    ...describeRecord(doc, selected),
  }));
}

export function reviewNote(review: ReviewCase): string {
  return review.result.decision === "insufficient_info"
    ? describeReview(review.result.evidence.flatMap((id) => {
        const doc = review.documents.find((item) => item.id === id);
        return doc ? [doc] : [];
      }))
    : "";
}

function csvCell(value: string | number | undefined): string {
  return '"' + String(value ?? "").replaceAll('"', '""') + '"';
}

export function reportCsv(reviews: ReviewCase[]): string {
  const rows: (string | number | undefined)[][] = [
    ["Case ID", "Question", "Decision", "Review note", "Record ID", "Source", "Page", "Supporting quote", "Rule"],
  ];
  for (const review of reviews) {
    const details = evidenceDetails(review);
    for (const item of details) {
      rows.push([review.result.case_id, review.question, review.result.decision, reviewNote(review), item.id, item.source, item.page, item.quote, item.rule]);
    }
  }
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsv(reviews: ReviewCase[]) {
  saveBlob(new Blob(["\uFEFF", reportCsv(reviews)], { type: "text/csv;charset=utf-8" }), "proofly-report.csv");
}

export async function downloadPdf(reviews: ReviewCase[]) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF();
  const canvas = document.createElement("canvas");
  canvas.width = 1240;
  canvas.height = 1754;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable.");
  const ctx = context;
  const margin = 80;
  let y = margin;
  let page = 0;
  function clearPage() {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#172033";
    y = margin;
  }
  function finishPage() {
    if (page++) pdf.addPage();
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, 210, 297);
    clearPage();
  }
  function line(text: string, bold = false) {
    ctx.font = (bold ? "bold 27px" : "22px") + " system-ui, sans-serif";
    const width = canvas.width - margin * 2;
    const parts: string[] = [];
    for (const paragraph of text.split("\n")) {
      let current = "";
      for (const char of Array.from(paragraph)) {
        if (ctx.measureText(current + char).width > width && current) {
          const space = current.lastIndexOf(" ");
          if (space > 0) { parts.push(current.slice(0, space)); current = current.slice(space + 1); }
          else { parts.push(current); current = ""; }
        }
        current += char;
      }
      parts.push(current);
    }
    for (const part of parts) {
      if (y > canvas.height - margin) {
        finishPage();
        ctx.font = (bold ? "bold 27px" : "22px") + " system-ui, sans-serif";
      }
      ctx.fillText(part, margin, y + 27);
      y += 35;
    }
    y += 12;
  }
  clearPage();
  line("PROOFLY | Decision report", true);
  for (const review of reviews) {
    line(review.result.case_id + " - " + review.result.decision.replaceAll("_", " "), true);
    line(review.question);
    if (reviewNote(review)) line("Reviewer check: " + reviewNote(review));
    for (const item of evidenceDetails(review)) {
      line(item.id + " | " + item.source + (item.page ? " | Page " + item.page : ""), true);
      line("Rule: " + item.rule);
      line("Source quote: " + item.quote);
    }
    y += 16;
  }
  finishPage();
  pdf.save("proofly-report.pdf");
}

export function readDocuments(value: string): WorkspaceDocument[] {
  const docs: unknown = JSON.parse(value);
  if (!Array.isArray(docs) || !docs.length || !docs.every((doc) =>
    doc && typeof doc.id === "string" && doc.id.trim() && typeof doc.text === "string" && doc.text.trim()
  )) throw new Error("Add at least one record with an ID and text.");
  if (new Set(docs.map((doc) => doc.id)).size !== docs.length) throw new Error("Record IDs must be unique.");
  return docs as WorkspaceDocument[];
}
