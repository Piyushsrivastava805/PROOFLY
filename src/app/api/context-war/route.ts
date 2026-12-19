import { evaluateCase } from "../../../lib/context-war/engine";
import type { RawDocument } from "../../../lib/context-war/types";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }
  const input = body as Record<string, unknown>;
  const caseId = input.case_id ?? input.caseId;
  const question = input.question;
  const documents = input.documents ?? input.records;

  if (typeof caseId !== "string" || !caseId.trim() || typeof question !== "string" || !question.trim() || !Array.isArray(documents) || !documents.length) {
    return Response.json({ error: "A case ID, question and documents are required" }, { status: 400 });
  }
  if (!documents.every((doc) => doc && typeof doc === "object" && !Array.isArray(doc) &&
    typeof doc.id === "string" && doc.id.trim() && typeof doc.text === "string" && doc.text.trim())) {
    return Response.json({ error: "Each document needs a string ID and text" }, { status: 400 });
  }

  const typedDocuments = documents as RawDocument[];
  const ids = new Set(typedDocuments.map((doc) => doc.id));
  if (ids.size !== typedDocuments.length) {
    return Response.json({ error: "Duplicate document IDs are not allowed" }, { status: 400 });
  }

  const result = evaluateCase({ caseId, question, documents: typedDocuments });
  if (!result.evidence.length || result.evidence.length > 5 ||
    new Set(result.evidence).size !== result.evidence.length || !result.evidence.every((id) => ids.has(id))) {
    return Response.json({ error: "Engine produced invalid evidence" }, { status: 500 });
  }
  return Response.json({ case_id: caseId, ...result });
}
