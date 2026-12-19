import { describe, expect, it } from "vitest";
import { POST } from "../../../app/api/context-war/route";
import { evaluateCase } from "../engine";
import type { RawDocument } from "../types";

const policy = { id: "P", text: "Nexa drive policy (final): CGPA of at least 7.0 and zero active backlogs." };
const evaluate = (documents: RawDocument[]) => evaluateCase({
  caseId: "CW-1", question: "Does Asha qualify for the Nexa drive?", documents,
});

describe("Minimum evidence and API contract", () => {
  it("omits satisfied requirements when another record is missing", () => {
    expect(evaluate([policy, { id: "A", text: "Asha CGPA is 7.2." }]))
      .toEqual({ decision: "insufficient_info", evidence: ["P"] });
  });
  it("cites the gap notice and policy", () => {
    expect(evaluate([policy, { id: "A", text: "Asha CGPA is 7.2." }, { id: "N", text: "Exam cell: Asha active backlog result pending." }]))
      .toEqual({ decision: "insufficient_info", evidence: ["P", "N"] });
  });
  it("cites both conflicting records and the policy", () => {
    expect(evaluate([policy, { id: "A", text: "Asha CGPA is 7.2." }, { id: "B", text: "Asha CGPA is 6.8." }, { id: "C", text: "Asha has no active backlogs." }]))
      .toEqual({ decision: "insufficient_info", evidence: ["P", "A", "B"] });
  });
  it("uses a single record when it proves both requirements", () => {
    expect(evaluate([policy, { id: "A", text: "Asha CGPA is 7.2 and has no active backlogs." }, { id: "B", text: "Asha CGPA is 7.2." }, { id: "C", text: "Asha has no active backlogs." }]))
      .toEqual({ decision: "eligible", evidence: ["P", "A"] });
  });
  it("selects the requested drive policy", () => {
    expect(evaluate([policy, { id: "Q", text: "Orion drive policy (final): minimum CGPA 9.0." }, { id: "A", text: "Asha CGPA is 7.2." }, { id: "B", text: "Asha has no active backlogs." }]))
      .toEqual({ decision: "eligible", evidence: ["P", "A", "B"] });
  });
  it("honors corrections with nonstandard record IDs", () => {
    expect(evaluate([policy, { id: "transcript-old", text: "Asha CGPA is 6.0." },
      { id: "C", text: "Official correction replaces transcript-old. Asha CGPA is 7.2." }, { id: "B", text: "Asha has no active backlogs." }]))
      .toEqual({ decision: "eligible", evidence: ["P", "C", "B"] });
  });
  it("returns the official response shape", async () => {
    const response = await POST(new Request("http://localhost/api/context-war", {
      method: "POST", body: JSON.stringify({ case_id: "CW-1", question: "Does Asha qualify for the Nexa drive?",
        documents: [policy, { id: "A", text: "Asha CGPA is 7.2." }, { id: "B", text: "Asha has no active backlogs." }] }),
    }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ case_id: "CW-1", decision: "eligible", evidence: ["P", "A", "B"] });
  });
  it("rejects missing document text and duplicate IDs", async () => {
    for (const documents of [[{ id: "A" }], [{ id: "A", text: "one" }, { id: "A", text: "two" }]]) {
      const response = await POST(new Request("http://localhost/api/context-war", {
        method: "POST", body: JSON.stringify({ case_id: "CW-1", question: "Is Asha eligible?", documents }),
      }));
      expect(response.status).toBe(400);
    }
  });
});
