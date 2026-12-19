import { describe, expect, it } from "vitest";
import { evaluateCase } from "../engine";
import type { RawDocument } from "../types";

const policy = { id: "P", text: "Nexa drive policy (final): minimum CGPA 7.0 and zero active backlogs." };
const cgpa = { id: "A", text: "Asha CGPA is 7.2." };
const backlog = { id: "B", text: "Asha has no active backlogs." };
function run(documents: RawDocument[]) {
  return evaluateCase({ caseId: "C", question: "Does Asha qualify for the Nexa drive?", documents });
}

describe("Context War regression cases", () => {
  it("selects the requested drive before choosing the final policy", () => {
    expect(run([{ id: "N", text: "Nexa drive policy: minimum CGPA 7.0." },
      { id: "O", text: "Orion drive policy (final): minimum CGPA 9.0." }, cgpa]))
      .toEqual({ decision: "eligible", evidence: ["N", "A"] });
  });
  it("does not apply another drive's policy", () => {
    expect(run([{ id: "O", text: "Orion drive policy (final): minimum CGPA 9.0." }, cgpa]).decision)
      .toBe("insufficient_info");
  });
  it("does not treat a draft mentioning final approval as final", () => {
    expect(run([policy, { id: "D", text: "Nexa drive policy draft awaiting final approval: minimum CGPA 9.0." }, cgpa, backlog]))
      .toEqual({ decision: "eligible", evidence: ["P", "A", "B"] });
  });
  it("does not cite another student's pending notice", () => {
    expect(run([policy, cgpa, { id: "R", text: "Exam cell: Rohan active backlog result pending." }]))
      .toEqual({ decision: "insufficient_info", evidence: ["P"] });
  });
  it("keeps a transcript with a policy note as a student record", () => {
    expect(run([policy, { id: "A", text: "Official transcript for Asha: CGPA 7.2. Meets policy requirements." }, backlog]))
      .toEqual({ decision: "eligible", evidence: ["P", "A", "B"] });
  });
  it("does not mix records labeled for another student", () => {
    expect(run([policy, { id: "R", text: "Official transcript for Rohan: CGPA 5.0." }, backlog]))
      .toEqual({ decision: "insufficient_info", evidence: ["P"] });
  });
  it("ignores unofficial notes even when they mention an official source", () => {
    expect(run([policy, cgpa, backlog, { id: "N", text: "Unofficial note: official transcript says Asha CGPA is 5.0." }]))
      .toEqual({ decision: "eligible", evidence: ["P", "A", "B"] });
  });
  it("does not let a draft correction replace an official record", () => {
    expect(run([policy, cgpa, backlog, { id: "D", text: "Draft correction replaces A. Asha CGPA is 5.0." }]))
      .toEqual({ decision: "eligible", evidence: ["P", "A", "B"] });
  });
  it("requests review when a policy also contains an unsupported requirement", () => {
    expect(run([{ id: "P", text: "Final policy: minimum CGPA 7.0 and no disciplinary action." }, cgpa]))
      .toEqual({ decision: "insufficient_info", evidence: ["P"] });
  });
  it("still accepts a proven disqualifier when another requirement needs review", () => {
    expect(run([{ id: "P", text: "Final policy: minimum CGPA 7.0 and no disciplinary action." },
      { id: "A", text: "Asha CGPA is 6.0." }]))
      .toEqual({ decision: "ineligible", evidence: ["P", "A"] });
  });
  it("requests review for an unsupported branch requirement", () => {
    expect(run([{ id: "P", text: "Final policy: minimum CGPA 7.0 and eligible branch Biotechnology." }, cgpa]))
      .toEqual({ decision: "insufficient_info", evidence: ["P"] });
  });
});
