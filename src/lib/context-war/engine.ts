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
  if (typeof doc.text === "string") return doc.text;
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
  return /\b(not final|draft|proposed)\b/i.test(text) && !/\bfinal\b/i.test(text.replace(/\bnot final\b/gi, ""));
}

function isPolicy(text: string): boolean {
  return /\b(policy|policies|criteria|requirements?)\b/i.test(text) ||
    /\b(?:minimum|min|required|requires?|must have)\s+(?:a\s+)?(?:cgpa|active backlogs?)\b/i.test(text) ||
    /\bcgpa\s*(?:of at least|at least|must be|>=|≥)/i.test(text);
}

function extractRules(doc: RawDocument): Rule[] {
  const text = getText(doc);
  const rules: Rule[] = [];

  const cgpaPatterns = [
    /\b(?:minimum|required|min|requires?)\s+(?:a\s+)?cgpa\s*(?:of at least|at least|of|is|:|=|>=|≥)?\s*(\d+(?:\.\d+)?)/i,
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
      /\b(?:replaces|corrects|supersedes)\s+([A-Za-z0-9_-]+)\b/gi,
      /\b(?:correction|corrected version)\s+of\s+([A-Za-z0-9_-]+)\b/gi,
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
  if (/\b(?:senior|friend|student)\s*(?:says|claims|message|:)|\bmessage from (?:a |the )?(?:senior|friend|student)\b/i.test(text)) return true;
  if (/\b(?:official|exam cell|registrar|placement office)\b/i.test(text)) return false;
  return /\b(message from|rumou?r|unverified|unofficial|whatsapp|hearsay|claimed|claims)\b/i.test(text);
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
  const documents = request.documents.filter((doc) => typeof doc.id === "string" && doc.id.length > 0);
  const subject = questionSubject(request.question);
  const relevant = documents.filter((doc) => sameSubjectOrUnspecified(getText(doc), subject));
  const superseded = getSupersededIds(relevant.filter((doc) => !isUnofficialMessage(getText(doc))));
  const active = relevant.filter((doc) => !superseded.has(doc.id) && !isUnofficialMessage(getText(doc)));
  const candidates = active.filter((doc) => isPolicy(getText(doc)) && !isDraft(getText(doc)));
  const finals = candidates.filter((doc) => /\bfinal\b/i.test(getText(doc)));
  const preferred = finals.length ? finals : candidates;
  const drive = request.question.match(/\b([A-Z][A-Za-z0-9-]*)\s+drive\b/)?.[1];
  const matchingDrive = drive ? preferred.filter((doc) => getText(doc).toLowerCase().includes(drive.toLowerCase() + " drive")) : [];
  const policies = matchingDrive.length ? matchingDrive : preferred;
  const rules = policies.flatMap(extractRules);

  if (!rules.length) {
    const source = policies[0] ?? active[0] ?? documents[0];
    return { decision: "insufficient_info", evidence: source ? [source.id] : [] };
  }

  const records = active.filter((doc) => !isPolicy(getText(doc)));
  const facts = records.filter((doc) => !isPendingRecord(getText(doc))).flatMap(extractFacts);
  const attributes: Attribute[] = ["cgpa", "backlogs"];
  const checks = attributes.flatMap((attribute) => {
    const applicable = rules.filter((rule) => rule.attribute === attribute);
    if (!applicable.length) return [];
    const values = new Set(applicable.map((rule) => rule.value));
    const matching = facts.filter((fact) => fact.attribute === attribute);
    return [{ attribute, rules: applicable, policyConflict: values.size > 1, facts: matching }];
  });

  // A single proven disqualifier settles the case even if another requirement is unresolved.
  for (const check of checks) {
    if (check.policyConflict || new Set(check.facts.map((fact) => fact.value)).size !== 1) continue;
    const rule = check.rules[0];
    const fact = check.facts[0];
    if (rule.operator === ">=" ? fact.value < rule.value : fact.value !== rule.value) {
      return { decision: "ineligible", evidence: [rule.sourceId, fact.sourceId] };
    }
  }

  const unresolved = checks.filter((check) => check.policyConflict || new Set(check.facts.map((fact) => fact.value)).size !== 1);
  if (unresolved.length) {
    const evidence = new Set<string>();
    for (const check of unresolved) {
      if (check.policyConflict) {
        const distinctRules = [...new Map(check.rules.map((rule) => [rule.value, rule])).values()];
        distinctRules.forEach((rule) => evidence.add(rule.sourceId));
        continue;
      }
      evidence.add(check.rules[0].sourceId);
      const distinctFacts = [...new Map(check.facts.map((fact) => [fact.value, fact])).values()];
      if (distinctFacts.length > 1) {
        distinctFacts.slice(0, 2).forEach((fact) => evidence.add(fact.sourceId));
      } else {
        const attribute = check.attribute === "cgpa" ? /\b(cgpa|transcript|grade)\b/i : /\b(backlogs?|arrears)\b/i;
        const pending = records.find((doc) => isPendingRecord(getText(doc)) && attribute.test(getText(doc)));
        if (pending) evidence.add(pending.id);
      }
    }
    return { decision: "insufficient_info", evidence: [...evidence].slice(0, 5) };
  }

  // Prefer a shared policy or record when it proves more than one requirement.
  const policyIds = checks.map((check) => new Set(check.rules.map((rule) => rule.sourceId)));
  const factIds = checks.map((check) => new Set(check.facts.map((fact) => fact.sourceId)));
  function smallestCover(groups: Set<string>[]): string[] {
    if (!groups.length) return [];
    const shared = [...groups[0]].find((id) => groups.every((group) => group.has(id)));
    return shared ? [shared] : [...new Set(groups.map((group) => [...group][0]))];
  }
  return { decision: "eligible", evidence: [...new Set([...smallestCover(policyIds), ...smallestCover(factIds)])] };
}
