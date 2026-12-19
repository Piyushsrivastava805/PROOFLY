import type {
  EvaluationRequest,
  EvaluationResult,
  RawDocument,
} from "./types";

type Attribute = "cgpa" | "backlogs";

type Rule = {
  attribute: Attribute;
  operator: ">=" | "==";
  value: number;
  sourceId: string;
};

type Fact = {
  attribute: Attribute;
  value: number;
  sourceId: string;
};

function getText(doc: RawDocument): string {
  return Object.entries(doc)
    .filter(([key]) => key !== "id")
    .map(([, value]) =>
      typeof value === "string" || typeof value === "number"
        ? String(value)
        : value && typeof value === "object"
          ? JSON.stringify(value)
          : ""
    )
    .join(" ");
}

function isDraft(text: string): boolean {
  return /\b(draft|proposed|not final)\b/i.test(text);
}

function isPolicy(text: string): boolean {
  return /\b(policy|eligibility|criteria|required|requirement)\b/i.test(text);
}

function extractRules(doc: RawDocument): Rule[] {
  const text = getText(doc);
  const rules: Rule[] = [];

  const cgpaPatterns = [
    /\b(?:minimum|required|min)\s+cgpa\s*(?:of|is|:|=)?\s*(\d+(?:\.\d+)?)/i,
    /\bcgpa\b[^.!?]{0,60}?(?:\b(?:at least|minimum(?: of)?|above)\b|>=|≥)\s*(\d+(?:\.\d+)?)/i,
    /\b(?:at least|minimum(?: of)?)\s*(\d+(?:\.\d+)?)\s*(?:cgpa|cumulative grade)/i,
  ];

  for (const pattern of cgpaPatterns) {
    const match = text.match(pattern);
    if (match) {
      rules.push({
        attribute: "cgpa",
        operator: ">=",
        value: Number(match[1]),
        sourceId: doc.id,
      });
      break;
    }
  }

  if (
    /\b(zero|no)\s+(?:active\s+)?backlogs?\b/i.test(text) ||
    /\bactive backlogs?\s*(?:must be|should be|=|:)?\s*0\b/i.test(text)
  ) {
    rules.push({
      attribute: "backlogs",
      operator: "==",
      value: 0,
      sourceId: doc.id,
    });
  }

  return rules;
}

function extractFacts(doc: RawDocument): Fact[] {
  const text = getText(doc);
  const facts: Fact[] = [];

  const cgpaPatterns = [
    /\b(?:cgpa|cumulative grade point average)\b\s*(?:is|of|:|=)?\s*(\d+(?:\.\d+)?)/i,
    /\bhas\s+(?:a\s+)?(\d+(?:\.\d+)?)\s+cgpa\b/i,
  ];

  for (const pattern of cgpaPatterns) {
    const match = text.match(pattern);
    if (match) {
      facts.push({
        attribute: "cgpa",
        value: Number(match[1]),
        sourceId: doc.id,
      });
      break;
    }
  }

  if (/\b(no|zero)\s+(?:active\s+)?backlogs?\b/i.test(text)) {
    facts.push({
      attribute: "backlogs",
      value: 0,
      sourceId: doc.id,
    });
  } else {
    const match = text.match(/\b(\d+)\s+active\s+backlogs?\b/i);

    if (match) {
      facts.push({
        attribute: "backlogs",
        value: Number(match[1]),
        sourceId: doc.id,
      });
    }
  }

  return facts;
}

function getSupersededIds(documents: RawDocument[]): Set<string> {
  const superseded = new Set<string>();

  for (const doc of documents) {
    const text = getText(doc);

    if (!/\b(correction|corrected|revised|official update)\b/i.test(text)) {
      continue;
    }

    if (typeof doc.corrects === "string") {
      superseded.add(doc.corrects);
    }

    const patterns = [
      /\b(?:replaces|corrects|supersedes)\s+(D\d+)\b/gi,
      /\b(?:correction|corrected version)\s+of\s+(D\d+)\b/gi,
    ];

    for (const pattern of patterns) {
      for (const match of text.matchAll(pattern)) {
        superseded.add(match[1]);
      }
    }
  }

  return superseded;
}


function isUnofficialMessage(text: string): boolean {
  return /\b(message from|senior says|senior:|rumou?r|unverified|unofficial|whatsapp|hearsay|claimed|claims)\b/i.test(text);
}

function isPendingRecord(text: string): boolean {
  return /\b(pending|awaiting|not yet available|unavailable|not published|missing)\b/i.test(text);
}

function questionSubject(question: string): string | undefined {
  return question.match(/\b(?:[Ii]s|[Dd]oes|[Cc]an|[Ww]ill|[Hh]as)\s+([A-Z][a-z]+(?: [A-Z][a-z]+)?)\b/)?.[1]?.toLowerCase();
}

function recordSubject(text: string): string | undefined {
  const direct = text.match(/\b([A-Z][a-z]+(?: [A-Z][a-z]+)?)\s+(?:CGPA|has|have)\b/);
  const labeled = text.match(/[:,]\s*([A-Z][a-z]+(?: [A-Z][a-z]+)?)\s*:/);
  return (direct?.[1] ?? labeled?.[1])?.toLowerCase();
}

function sameSubjectOrUnspecified(text: string, subject: string | undefined): boolean {
  if (!subject || isPolicy(text)) return true;
  const name = recordSubject(text);
  return !name || name === subject;
}

export function evaluateCase(request: EvaluationRequest): EvaluationResult {
  const documents = request.documents.filter(
    (doc) => typeof doc.id === "string" && doc.id.length > 0
  );
  const subject = questionSubject(request.question);
  const relevant = documents.filter((doc) => sameSubjectOrUnspecified(getText(doc), subject));
  const superseded = getSupersededIds(
    relevant.filter((doc) => !isUnofficialMessage(getText(doc)))
  );
  const active = relevant.filter(
    (doc) => !superseded.has(doc.id) && !isUnofficialMessage(getText(doc))
  );
  const candidates = active.filter((doc) => isPolicy(getText(doc)) && !isDraft(getText(doc)));
  const finals = candidates.filter((doc) => /\bfinal\b/i.test(getText(doc)));
  const policies = finals.length ? finals : candidates;
  const rules = policies.flatMap(extractRules);

  if (!rules.length) {
    const evidence = policies.length ? policies.map((doc) => doc.id) : (active[0] ?? documents[0]) ? [(active[0] ?? documents[0]).id] : [];
    return { decision: "insufficient_info", evidence: [...new Set(evidence)].slice(0, 5) };
  }

  const records = active.filter((doc) => !isPolicy(getText(doc)));
  const facts = records.filter((doc) => !isPendingRecord(getText(doc))).flatMap(extractFacts);
  const evidence = new Set<string>();
  let uncertain = false;

  for (const rule of rules) {
    const matching = facts.filter((fact) => fact.attribute === rule.attribute);
    const values = new Set(matching.map((fact) => fact.value));
    if (values.size === 1) {
      const fact = matching[0];
      const passed = rule.operator === ">=" ? fact.value >= rule.value : fact.value === rule.value;
      if (!passed) {
        return { decision: "ineligible", evidence: [...new Set([rule.sourceId, fact.sourceId])] };
      }
      evidence.add(rule.sourceId);
      evidence.add(fact.sourceId);
    } else {
      uncertain = true;
      evidence.add(rule.sourceId);
      if (values.size > 1) {
        matching.forEach((fact) => evidence.add(fact.sourceId));
      } else {
        const attribute = rule.attribute === "cgpa" ? /\b(cgpa|transcript|grade)\b/i : /\b(backlogs?|arrears)\b/i;
        records.filter((doc) => isPendingRecord(getText(doc)) && attribute.test(getText(doc)))
          .forEach((doc) => evidence.add(doc.id));
      }
    }
  }

  return {
    decision: uncertain ? "insufficient_info" : "eligible",
    evidence: [...evidence].slice(0, 5),
  };
}
