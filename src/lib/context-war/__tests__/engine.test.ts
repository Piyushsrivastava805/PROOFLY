import { describe, it, expect } from "vitest";
import { evaluateCase } from "../engine";

describe("PROOFLY Context War Engine", () => {
  it("passes the official hackathon demo", () => {
    const result = evaluateCase({
      caseId: "demo",
      question: "Is Asha eligible?",
      documents: [
        { id: "D1", text: "Final policy: minimum CGPA 7.0 and zero active backlogs." },
        { id: "D2", text: "Draft policy: minimum CGPA 7.5." },
        { id: "D3", text: "Asha CGPA is 7.2." },
        { id: "D5", text: "Asha has zero active backlogs." },
      ],
    });

    expect(result).toEqual({
      decision: "eligible",
      evidence: ["D1", "D3", "D5"],
    });
  });

  it("ignores draft policies when a final policy exists", () => {
    const result = evaluateCase({
      caseId: "test",
      question: "Is Asha eligible?",
      documents: [
        { id: "D1", text: "Final eligibility policy: minimum CGPA 7.0." },
        { id: "D2", text: "Draft policy: minimum CGPA 8.0." },
        { id: "D3", text: "Asha CGPA is 7.5." },
      ],
    });

    expect(result.decision).toBe("eligible");
    expect(result.evidence).not.toContain("D2");
  });

  it("identifies a proven disqualifier", () => {
    const result = evaluateCase({
      caseId: "test",
      question: "Is Asha eligible?",
      documents: [
        { id: "D1", text: "Final policy: minimum CGPA 7.0 and zero active backlogs." },
        { id: "D3", text: "Asha CGPA is 8.5." },
        { id: "D4", text: "Asha has 2 active backlogs." },
      ],
    });

    expect(result.decision).toBe("ineligible");
  });

  it("returns insufficient_info when required evidence is missing", () => {
    const result = evaluateCase({
      caseId: "test",
      question: "Is Asha eligible?",
      documents: [
        { id: "D1", text: "Final policy: minimum CGPA 7.0 and zero active backlogs." },
        { id: "D3", text: "Asha CGPA is 8.0." },
      ],
    });

    expect(result.decision).toBe("insufficient_info");
  });

  it("detects conflicting equal-authority evidence", () => {
    const result = evaluateCase({
      caseId: "test",
      question: "Is Asha eligible?",
      documents: [
        { id: "D1", text: "Final policy: minimum CGPA 7.0." },
        { id: "D3", text: "Asha CGPA is 8.0." },
        { id: "D4", text: "Asha CGPA is 6.0." },
      ],
    });

    expect(result.decision).toBe("insufficient_info");
  });

  it("uses an official correction instead of the earlier record", () => {
    const result = evaluateCase({
      caseId: "test",
      question: "Is Asha eligible?",
      documents: [
        { id: "D1", text: "Final policy: minimum CGPA 7.0." },
        { id: "D3", text: "Asha CGPA is 6.0." },
        { id: "D4", text: "Official correction notice replaces D3. Asha CGPA is 8.0." },
      ],
    });

    expect(result.decision).toBe("eligible");
    expect(result.evidence).not.toContain("D3");
    expect(result.evidence).toContain("D4");
  });
});
