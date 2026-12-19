import { evaluateCase } from "@/lib/context-war/engine";
import type { RawDocument } from "@/lib/context-war/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "Invalid request body" }, { status: 400 });
    }

    const input = body as Record<string, unknown>;

    const caseId = input.caseId ?? input.case_id;
    const question = input.question;
    const documents = input.documents ?? input.records;

    if (
      typeof caseId !== "string" ||
      typeof question !== "string" ||
      !Array.isArray(documents)
    ) {
      return Response.json(
        { error: "caseId, question and documents are required" },
        { status: 400 }
      );
    }

    if (
      documents.length === 0 ||
      !documents.every(
        (doc) =>
          doc &&
          typeof doc === "object" &&
          typeof (doc as Record<string, unknown>).id === "string"
      )
    ) {
      return Response.json(
        { error: "Documents must have unique string IDs" },
        { status: 400 }
      );
    }

    const typedDocuments = documents as RawDocument[];
    const ids = typedDocuments.map((doc) => doc.id);

    if (new Set(ids).size !== ids.length) {
      return Response.json(
        { error: "Duplicate document IDs are not allowed" },
        { status: 400 }
      );
    }

    const result = evaluateCase({
      caseId,
      question,
      documents: typedDocuments,
    });

    if (
      result.evidence.length < 1 ||
      result.evidence.length > 5 ||
      new Set(result.evidence).size !== result.evidence.length ||
      !result.evidence.every((id) => ids.includes(id))
    ) {
      return Response.json(
        { error: "Engine produced invalid evidence" },
        { status: 500 }
      );
    }

    return Response.json({ case_id: caseId, ...result });
  } catch {
    return Response.json(
      { error: "Invalid JSON request" },
      { status: 400 }
    );
  }
}