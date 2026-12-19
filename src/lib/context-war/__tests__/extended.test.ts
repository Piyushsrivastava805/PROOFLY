import { describe, expect, it } from "vitest";
import { evaluateCase } from "../engine";

const policy = { id: "P", text: "Final policy: minimum CGPA 7.0, minimum attendance 75%, eligible branches CSE and IT, and no active offers." };
function run(records: { id: string; text: string }[], question = "Is Asha eligible?") {
  return evaluateCase({ caseId: "C", question, documents: [policy, ...records] });
}

describe("additional placement requirements", () => {
  const records = [
    { id: "A", text: "Asha CGPA is 7.2." },
    { id: "B", text: "Asha attendance is 80%." },
    { id: "C", text: "Asha branch is CSE." },
    { id: "D", text: "Asha has no active offers." },
  ];
  it("evaluates attendance, branch and offers", () => {
    expect(run(records)).toEqual({ decision: "eligible", evidence: ["P", "A", "B", "C", "D"] });
  });
  it("uses a proven disqualifier when other records are missing", () => {
    expect(run([{ id: "B", text: "Asha attendance is 65%." }]))
      .toEqual({ decision: "ineligible", evidence: ["P", "B"] });
  });
  it("flags missing branch evidence", () => {
    expect(run(records.filter((record) => record.id !== "C")))
      .toEqual({ decision: "insufficient_info", evidence: ["P"] });
  });
  it("rejects an unlisted branch", () => {
    expect(run(records.map((record) => record.id === "C" ? { ...record, text: "Asha branch is ECE." } : record)).decision)
      .toBe("ineligible");
  });
  it("keeps another student's attendance separate", () => {
    expect(run([...records, { id: "R", text: "Rohan attendance is 50%." }]).decision).toBe("eligible");
  });
  it("does not mistake the pronoun it for the IT branch", () => {
    const documents = [{ id: "P", text: "Final policy: eligible branch CSE. It applies to this drive." }, { id: "A", text: "Asha branch is IT." }];
    expect(evaluateCase({ caseId: "C", question: "Is Asha eligible?", documents }).decision).toBe("ineligible");
  });
});