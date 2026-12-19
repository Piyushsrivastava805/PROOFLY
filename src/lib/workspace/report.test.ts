import { describe, expect, it } from "vitest";
import { evaluateCase } from "../context-war/engine";
import { makePdfRecords } from "./pdf";
import { evidenceDetails, readDocuments, reportCsv, reviewNote } from "./report";
import type { ReviewCase, WorkspaceDocument } from "./types";

const documents: WorkspaceDocument[] = [
  { id: "P", text: "Final policy: minimum CGPA 7.0 and zero active backlogs.", sourceName: "Policy.pdf", page: 2 },
  { id: "A", text: "Asha CGPA is 7.2.", sourceName: "Transcript.pdf", page: 1 },
  { id: "B", text: "Asha has zero active backlogs.", sourceName: "Exam.pdf", page: 3 },
];

function review(docs = documents): ReviewCase {
  const question = "Is Asha eligible?";
  return { question, documents: docs, result: { case_id: "C1", ...evaluateCase({ caseId: "C1", question, documents: docs }) } };
}

describe("review workspace", () => {
  it("preserves PDF page provenance and assigns unused IDs", () => {
    expect(makePdfRecords("New.pdf", [{ page: 4, text: "Record" }], [{ id: "D1", text: "Existing" }]))
      .toEqual([{ id: "D2", text: "Record", sourceName: "New.pdf", page: 4 }]);
  });
  it("shows verbatim source quotes with the policy rule", () => {
    const details = evidenceDetails(review());
    expect(details.map((d) => d.id)).toEqual(["P", "A", "B"]);
    expect(details[1]).toMatchObject({ source: "Transcript.pdf", page: 1, quote: documents[1].text });
    expect(details[1].rule).toContain("Policy P requires CGPA");
    expect(reviewNote(review())).toBe("");
  });
  it("recommends review for conflicting records", () => {
    const conflict = review([...documents, { id: "X", text: "Official transcript: Asha CGPA is 6.8." }]);
    expect(conflict.result.decision).toBe("insufficient_info");
    expect(reviewNote(conflict)).toContain("disagree");
  });
  it("exports quoted CSV fields and page references", () => {
    const csv = reportCsv([review()]);
    expect(csv).toContain('"Transcript.pdf","1","Asha CGPA is 7.2."');
    const escaped = reportCsv([review([{ ...documents[0], sourceName: 'Policy "final".pdf' }, ...documents.slice(1)])]);
    expect(escaped).toContain('"Policy ""final"".pdf"');
  });
  it("rejects invalid and duplicate input records", () => {
    expect(() => readDocuments('[{"id":"A","text":""}]')).toThrow();
    expect(() => readDocuments(JSON.stringify([documents[0], documents[0]]))).toThrow();
  });
  it("evaluates separate students against shared records", () => {
    const shared = [...documents, { id: "R", text: "Rohan CGPA is 6.8." }];
    expect(review(shared).result.decision).toBe("eligible");
    expect(evaluateCase({ caseId: "C2", question: "Is Rohan eligible?", documents: shared }).decision).toBe("ineligible");
  });
});
