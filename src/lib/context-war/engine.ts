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
    /\bcgpa\b[^.!?]{0,60}?\b(?:at least|minimum(?: of)?|>=|above)\s*(\d+(?:\.\d+)?)/i,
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

export function evaluateCase(
  request: EvaluationRequest
): EvaluationResult {
  const documents = request.documents.filter(
    (doc) => typeof doc.id === "string" && doc.id.length > 0
  );

  if (documents.length === 0) {
    return { decision: "insufficient_info", evidence: [] };
  }

  const superseded = getSupersededIds(documents);

  const activeDocuments = documents.filter(
    (doc) => !superseded.has(doc.id)
  );

  const policies = activeDocuments.filter((doc) => {
    const text = getText(doc);
    return isPolicy(text) && !isDraft(text);
  });

  if (policies.length === 0) {
    return {
      decision: "insufficient_info",
      evidence: [],
    };
  }

  const rules = policies.flatMap(extractRules);

  if (rules.length === 0) {
    return {
      decision: "insufficient_info",
      evidence: policies.map((doc) => doc.id).slice(0, 5),
    };
  }

  const facts = activeDocuments
    .filter((doc) => !isPolicy(getText(doc)))
    .flatMap(extractFacts);

  const evidence = new Set<string>();
  let missingInformation = false;

  for (const rule of rules) {
    const matchingFacts = facts.filter(
      (fact) => fact.attribute === rule.attribute
    );

    if (matchingFacts.length === 0) {
      evidence.add(rule.sourceId);
      missingInformation = true;
      continue;
    }

    const values = new Set(matchingFacts.map((fact) => fact.value));

    if (values.size > 1) {
      matchingFacts.forEach((fact) => evidence.add(fact.sourceId));
      evidence.add(rule.sourceId);

      return {
        decision: "insufficient_info",
        evidence: [...evidence].slice(0, 5),
      };
    }

    const fact = matchingFacts[0];

    const passed =
      rule.operator === ">="
        ? fact.value >= rule.value
        : fact.value === rule.value;

    if (!passed) {
      return {
        decision: "ineligible",
        evidence: [rule.sourceId, fact.sourceId],
      };
    }

    evidence.add(rule.sourceId);
    evidence.add(fact.sourceId);
  }

  return {
    decision: missingInformation ? "insufficient_info" : "eligible",
    evidence: [...evidence].slice(0, 5),
  };
}