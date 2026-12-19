import { describe, expect, it } from "vitest";
import { POST } from "../../../app/api/context-war/route";

const packet = {
  case_id: "CW-001",
  question: "Is Asha eligible?",
  documents: [
    { id: "D1", text: "Final policy: minimum CGPA 7.0 and zero active backlogs." },
    { id: "D3", text: "Asha CGPA is 7.2." },
    { id: "D5", text: "Asha has zero active backlogs." },
  ],
};

function submit(body: unknown) {
  return POST(new Request("http://localhost/api/context-war", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  }));
}

describe("Context War API responses", () => {
  it("returns the required response for the example packet", async () => {
    const response = await submit(packet);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ case_id: "CW-001", decision: "eligible", evidence: ["D1", "D3", "D5"] });
  });
  it("returns a review decision for an incomplete packet", async () => {
    const response = await submit({ ...packet, documents: packet.documents.slice(0, 2) });
    expect(await response.json()).toEqual({ case_id: "CW-001", decision: "insufficient_info", evidence: ["D1"] });
  });
  it("explains when required request fields are missing", async () => {
    const response = await submit({ ...packet, question: "" });
    expect(response.status).toBe(400);
    expect(await response.json()).toHaveProperty("error");
  });
  it("explains when record IDs are repeated", async () => {
    const response = await submit({ ...packet, documents: [...packet.documents, packet.documents[0]] });
    expect(response.status).toBe(400);
    expect(await response.json()).toHaveProperty("error");
  });
});
