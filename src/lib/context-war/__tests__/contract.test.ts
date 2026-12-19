import { describe, expect, it } from "vitest";
import { evaluateCase } from "../engine";
import type { RawDocument } from "../types";

function evaluate(documents: RawDocument[]) {
  return evaluateCase({ caseId: "CW-001", question: "Does Asha qualify for the Nexa drive?", documents });
}

const policy = { id: "D1", text: "Nexa drive policy (final): CGPA of at least 7.0 and zero active backlogs." };

describe("Context War official contract scenarios", () => {
  it("ignores a senior's misleading message in the official sample", () => {
    expect(evaluate([
      policy,
      { id: "D2", text: "Nexa drive policy (draft): CGPA of at least 7.5." },
      { id: "D3", text: "Official transcript, Asha: CGPA 7.2." },
      { id: "D4", text: "Message from a senior: Nexa now needs a CGPA of 8.0." },
      { id: "D5", text: "Exam cell record, Asha: no active backlogs." },
    ])).toEqual({ decision: "eligible", evidence: ["D1", "D3", "D5"] });
  });

  it("cites a pending notice for missing evidence", () => {
    expect(evaluate([
      policy,
      { id: "D3", text: "Asha CGPA is 7.2." },
      { id: "D6", text: "Exam cell: Asha active backlog result pending." },
    ])).toEqual({ decision: "insufficient_info", evidence: ["D1", "D3", "D6"] });
  });

  it("cites only the policy when a required record is absent", () => {
    expect(evaluate([policy])).toEqual({ decision: "insufficient_info", evidence: ["D1"] });
  });

  it("finds a proven disqualifier even when another requirement conflicts", () => {
    expect(evaluate([
      policy,
      { id: "D3", text: "Official transcript, Asha: CGPA 7.2." },
      { id: "D4", text: "Official record, Asha: CGPA 6.8." },
      { id: "D5", text: "Exam cell record, Asha: 1 active backlog." },
    ])).toEqual({ decision: "ineligible", evidence: ["D1", "D5"] });
  });

  it("prefers a final policy over an unmarked older policy", () => {
    expect(evaluate([
      policy,
      { id: "D2", text: "Nexa policy: minimum CGPA 8.0." },
      { id: "D3", text: "Asha CGPA is 7.2." },
      { id: "D5", text: "Asha has zero active backlogs." },
    ])).toEqual({ decision: "eligible", evidence: ["D1", "D3", "D5"] });
  });
});

