import { describe, expect, it } from "vitest";
import { evaluateCase } from "../engine";
import type { RawDocument } from "../types";

const policy = { id: "P1", text: "Final policy: CGPA >= 7.0 and zero active backlogs." };
function evaluate(documents: RawDocument[], question = "Does Neha qualify?") {
  return evaluateCase({ caseId: "test", question, documents });
}

describe("Student records and varied cases", () => {
  it("accepts the cutoff", () => {
    expect(evaluate([policy, { id: "A", text: "Neha CGPA is 7.0." }, { id: "B", text: "Neha has zero active backlogs." }]).decision).toBe("eligible");
  });
  it("rejects a below cutoff CGPA", () => {
    expect(evaluate([policy, { id: "A", text: "Neha CGPA is 6.9." }])).toEqual({ decision: "ineligible", evidence: ["P1", "A"] });
  });
  it("rejects an active backlog even without a CGPA", () => {
    expect(evaluate([policy, { id: "B", text: "Neha has 1 active backlog." }])).toEqual({ decision: "ineligible", evidence: ["P1", "B"] });
  });
  it("ignores records for other students", () => {
    expect(evaluate([policy, { id: "A", text: "Neha CGPA is 7.4." }, { id: "B", text: "Neha has no active backlogs." },
      { id: "C", text: "Official transcript, Rohan: CGPA 5.0." }])).toEqual({ decision: "eligible", evidence: ["P1", "A", "B"] });
  });
  it("does not use another student's record to fill a gap", () => {
    expect(evaluate([policy, { id: "A", text: "Rohan CGPA is 8.0." }, { id: "B", text: "Neha has no active backlogs." }])).toEqual({ decision: "insufficient_info", evidence: ["P1", "B"] });
  });
  it("handles a packet of thirty records", () => {
    const noise = Array.from({ length: 27 }, (_, i) => ({ id: "N" + i, text: "Official transcript, Rohan: CGPA 5.0." }));
    expect(evaluate([policy, ...noise, { id: "A", text: "Official transcript, Neha: CGPA 7.4." }, { id: "B", text: "Exam cell record, Neha: no active backlogs." }])).toEqual({ decision: "eligible", evidence: ["P1", "A", "B"] });
  });
  it("does not treat a draft alone as a final policy", () => {
    expect(evaluate([{ id: "D", text: "Draft policy: minimum CGPA 7.0." }]).decision).toBe("insufficient_info");
  });
  it("uses the corrected record", () => {
    expect(evaluate([{ id: "P1", text: "Final policy: minimum CGPA 7.0." }, { id: "D3", text: "Neha CGPA is 6.0." },
      { id: "D4", text: "Official correction notice replaces D3. Neha CGPA is 7.5." }])).toEqual({ decision: "eligible", evidence: ["P1", "D4"] });
  });
});
