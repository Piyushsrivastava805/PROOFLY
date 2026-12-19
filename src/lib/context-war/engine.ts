import type {
  EvaluationRequest,
  EvaluationResult,
  RawDocument,
} from "./types";

type Attribute = "cgpa" | "backlogs" | "attendance" | "branch" | "offers";

type Rule = {
  attribute: Attribute;
  operator: ">=" | "==" | "in";
  value: number | string;
  sourceId: string;
};

type Fact = {
  attribute: Attribute;
  value: number | string;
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
  const status = text.match(/\b(?:not final|draft|proposed|final)\b/i)?.[0].toLowerCase();
  return status === "not final" || status === "draft" || status === "proposed";
}

function isDraftCorrection(text: string): boolean {
  return /\b(?:draft|proposed)\s+(?:correction|update|notice|record|transcript)\b|\b(?:correction|update|notice)\s*\(draft\)/i.test(text);
}

function isPolicy(text: string): boolean {
  if (/^\s*(?:official\s+)?(?:transcript|student record|exam cell|registrar record|grade report|academic record)\b/i.test(text)) return false;
  return /\b(policy|policies|criteria|requirements?)\b/i.test(text) ||
    /\b(?:minimum|min|required|requires?|must have)\s+(?:a\s+)?(?:cgpa|active backlogs?)\b/i.test(text) ||
    /\bcgpa\s*(?:of at least|at least|must be|>=|≥)/i.test(text);
}

const branches: [RegExp, string][] = [
  [/\b(?:CSE|[Cc]omputer science(?: and engineering)?)\b/, "CSE"],
  [/\b(?:IT|[Ii]nformation technology)\b/, "IT"],
  [/\b(?:ECE|[Ee]lectronics and communication(?: engineering)?)\b/, "ECE"],
  [/\b(?:EEE|[Ee]lectrical engineering)\b/, "EEE"],
  [/\b(?:ME|[Mm]echanical engineering)\b/, "ME"],
  [/\b(?:CE|[Cc]ivil engineering)\b/, "CE"],
];
function branchNames(text: string): string[] {
  return branches.filter(([pattern]) => { pattern.lastIndex = 0; return pattern.test(text); }).map(([, name]) => name).sort();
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

  const attendance = text.match(/\b(?:minimum|required)\s+attendance\s*(?:of|is|:|=)?\s*(\d+(?:\.\d+)?)\s*%/i)
    ?? text.match(/\b(?:minimum|required|at least)\s+(?:attendance\s*(?:of|is|:)?\s*)?(\d+(?:\.\d+)?)\s*%?\s*(?:attendance|$)/i)
    ?? text.match(/\battendance\b[^.!?]{0,35}?\b(?:at least|minimum(?: of)?|>=)\s*(\d+(?:\.\d+)?)\s*%/i);
  if (attendance && /\battendance\b/i.test(text)) {
    rules.push({ attribute: "attendance", operator: ">=", value: Number(attendance[1]), sourceId: doc.id });
  }
  if (/\b(?:branches|branch|departments?|streams?)\b/i.test(text)) {
    const names = branchNames(text);
    if (names.length) rules.push({ attribute: "branch", operator: "in", value: names.join("|"), sourceId: doc.id });
  }
  if (/\b(?:no|zero)\s+(?:active|existing|prior)\s+(?:job\s+)?offers?\b/i.test(text)) {
    rules.push({ attribute: "offers", operator: "==", value: 0, sourceId: doc.id });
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

  const attendance = text.match(/\battendance\s*(?:is|of|:|=)?\s*(\d+(?:\.\d+)?)\s*%/i)
    ?? text.match(/\b(\d+(?:\.\d+)?)\s*%\s+attendance\b/i);
  if (attendance) facts.push({ attribute: "attendance", value: Number(attendance[1]), sourceId: doc.id });
  const branch = text.match(/\b(?:branch|department|stream)\s*(?:is|of|:|=)?\s*([^.!?,;\n]+)/i);
  if (branch) {
    const names = branchNames(branch[1]);
    if (names.length === 1) facts.push({ attribute: "branch", value: names[0], sourceId: doc.id });
  }
  if (/\b(?:no|zero)\s+(?:active|existing|prior)\s+(?:job\s+)?offers?\b/i.test(text)) {
    facts.push({ attribute: "offers", value: 0, sourceId: doc.id });
  } else {
    const offers = text.match(/\b(\d+)\s+(?:active|existing|prior)\s+(?:job\s+)?offers?\b/i);
    if (offers) facts.push({ attribute: "offers", value: Number(offers[1]), sourceId: doc.id });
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
  if (/\b(?:unverified|unofficial|whatsapp|hearsay|rumou?r)\b/i.test(text)) return true;
  if (/\b(?:senior|friend|student)\s*(?:says|claims|message|:)|\bmessage from (?:a |the )?(?:senior|friend|student)\b/i.test(text)) return true;
  if (/\b(?:official|exam cell|registrar|placement office)\b/i.test(text)) return false;
  return /\b(message from|claimed|claims)\b/i.test(text);
}

function isPendingRecord(text: string): boolean {
  return /\b(pending|awaiting|not yet available|unavailable|not published|missing)\b/i.test(text);
}

function questionSubject(question: string): string | undefined {
  return question.match(/\b(?:[Ii]s|[Dd]oes|[Cc]an|[Ww]ill|[Hh]as)\s+([A-Z][a-z]+(?: [A-Z][a-z]+)?)\b/)?.[1]?.toLowerCase();
}

function recordSubject(text: string): string | undefined {
  const direct = text.match(/\b([A-Z][a-z]+(?: [A-Z][a-z]+)?)(?:\s+|'s\s+)(?:CGPA|has|have|attendance|branch|department|stream|active\s+backlogs?)\b/);
  const labeled = text.match(/[:,]\s*([A-Z][a-z]+(?: [A-Z][a-z]+)?)\s*:/);
  const forStudent = text.match(/\b(?:for|student)\s+([A-Z][a-z]+(?: [A-Z][a-z]+)?)(?=\s*[:.,]|\s+(?:CGPA|has|attendance|active)\b)/);
  return (direct?.[1] ?? labeled?.[1] ?? forStudent?.[1])?.toLowerCase();
}

function sameSubjectOrUnspecified(text: string, subject: string | undefined): boolean {
  if (!subject || isPolicy(text)) return true;
  const name = recordSubject(text);
  return !name || name === subject;
}

// A recognized rule must not hide an additional requirement we cannot evaluate.
function hasUninterpretedRequirement(doc: RawDocument): boolean {
  const text = getText(doc);
  const rules = extractRules(doc);
  const mentions: [Attribute, RegExp][] = [
    ["cgpa", /\b(?:cgpa|cumulative grade point average)\b/i],
    ["backlogs", /\b(?:backlogs?|arrears)\b/i],
    ["attendance", /\battendance\b/i],
    ["branch", /\b(?:branches|branch|departments?|streams?)\b/i],
    ["offers", /\b(?:job\s+)?offers?\b/i],
  ];
  return mentions.some(([attribute, pattern]) => pattern.test(text) && !rules.some((rule) => rule.attribute === attribute)) ||
    /\b(?:disciplinary|certifications?|graduation year|work authorization|tuition|fee clearance|credits required)\b/i.test(text);
}

export function evaluateCase(request: EvaluationRequest): EvaluationResult {
  const documents = request.documents.filter((doc) => typeof doc.id === "string" && doc.id.length > 0);
  const subject = questionSubject(request.question);
  const relevant = documents.filter((doc) => sameSubjectOrUnspecified(getText(doc), subject) && !isDraftCorrection(getText(doc)));
  const superseded = getSupersededIds(relevant.filter((doc) => !isUnofficialMessage(getText(doc))));
  const active = relevant.filter((doc) => !superseded.has(doc.id) && !isUnofficialMessage(getText(doc)));
  const candidates = active.filter((doc) => isPolicy(getText(doc)) && !isDraft(getText(doc)));
  const drive = request.question.match(/\b([A-Z][A-Za-z0-9-]*)\s+drive\b/)?.[1];
  const namedDrive = (text: string) => text.match(/\b([A-Z][A-Za-z0-9-]*)\s+drive\b/)?.[1]?.toLowerCase();
  const scoped = drive
    ? candidates.filter((doc) => !namedDrive(getText(doc)) || namedDrive(getText(doc)) === drive.toLowerCase())
    : candidates;
  const matchingDrive = drive ? scoped.filter((doc) => namedDrive(getText(doc)) === drive.toLowerCase()) : [];
  const applicable = matchingDrive.length ? matchingDrive : scoped;
  const finals = applicable.filter((doc) => /\bfinal\b/i.test(getText(doc)));
  const policies = finals.length ? finals : applicable;
  const rules = policies.flatMap(extractRules);

  if (!rules.length) {
    const source = policies[0] ?? active[0] ?? documents[0];
    return { decision: "insufficient_info", evidence: source ? [source.id] : [] };
  }

  const records = active.filter((doc) => !isPolicy(getText(doc)));
  const facts = records.filter((doc) => !isPendingRecord(getText(doc))).flatMap(extractFacts);
  const attributes: Attribute[] = ["cgpa", "backlogs", "attendance", "branch", "offers"];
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
    const fails = rule.operator === ">=" ? typeof fact.value !== "number" || typeof rule.value !== "number" || fact.value < rule.value : rule.operator === "in" ? !String(rule.value).split("|").includes(String(fact.value)) : fact.value !== rule.value;
    if (fails) {
      return { decision: "ineligible", evidence: [rule.sourceId, fact.sourceId] };
    }
  }

  const uninterpreted = policies.find(hasUninterpretedRequirement);
  if (uninterpreted) return { decision: "insufficient_info", evidence: [uninterpreted.id] };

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
        const attribute = {
          cgpa: /\b(cgpa|transcript|grade)\b/i,
          backlogs: /\b(backlogs?|arrears)\b/i,
          attendance: /\battendance\b/i,
          branch: /\b(branch|department|stream)\b/i,
          offers: /\boffers?\b/i,
        }[check.attribute];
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
    const full = (1 << groups.length) - 1;
    const best = new Map<number, string[]>([[0, []]]);
    const ids = [...new Set(groups.flatMap((group) => [...group]))];
    for (const id of ids) {
      const mask = groups.reduce((bits, group, index) => group.has(id) ? bits | (1 << index) : bits, 0);
      for (const [covered, chosen] of [...best]) {
        const next = covered | mask;
        const previous = best.get(next);
        if (!previous || chosen.length + 1 < previous.length) best.set(next, [...chosen, id]);
      }
    }
    return best.get(full) ?? [];
  }
  return { decision: "eligible", evidence: [...new Set([...smallestCover(policyIds), ...smallestCover(factIds)])].slice(0, 5) };
}


function supportingQuote(doc: RawDocument): string {
  const text = getText(doc);
  const policy = isPolicy(text);
  const sentences = text.split(/(?<=[.!?])(?=\s+[A-Z])/g);
  let offset = 0;
  let start = -1;
  let end = -1;
  for (const sentence of sentences) {
    const at = text.indexOf(sentence, offset);
    const matches = policy ? extractRules({ id: doc.id, text: sentence }).length : extractFacts({ id: doc.id, text: sentence }).length;
    if (matches || isPendingRecord(sentence)) {
      if (start < 0) start = at;
      end = at + sentence.length;
    }
    offset = at + sentence.length;
  }
  return start >= 0 ? text.slice(start, end).trim() : text;
}

// Explain only the records selected by the evaluator. Quotes remain verbatim.
export function describeRecord(doc: RawDocument, selected: RawDocument[]): { quote: string; rule: string } {
  const text = getText(doc);
  const format = (attribute: Attribute, value: number | string) => {
    if (attribute === "cgpa") return "CGPA ≥ " + value;
    if (attribute === "attendance") return "Attendance ≥ " + value + "%";
    if (attribute === "branch") return "Branch in " + String(value).replaceAll("|", " / ");
    return (attribute === "backlogs" ? "Active backlogs = " : "Active offers = ") + value;
  };
  if (isPolicy(text)) {
    const rules = extractRules(doc);
    return { quote: supportingQuote(doc), rule: rules.map((r) => format(r.attribute, r.value)).join(" · ") || "Policy requirement" };
  }
  const facts = extractFacts(doc);
  const rules = selected.filter((item) => isPolicy(getText(item))).flatMap(extractRules);
  const explanations = facts.map((fact) => {
    const name = { cgpa: "CGPA", backlogs: "Active backlogs", attendance: "Attendance", branch: "Branch", offers: "Active offers" }[fact.attribute];
    const rule = rules.find((item) => item.attribute === fact.attribute);
    return name + " = " + fact.value + (rule ? " · Policy " + rule.sourceId + " requires " + format(rule.attribute, rule.value) : "");
  });
  return { quote: supportingQuote(doc), rule: explanations.join(" · ") || (isPendingRecord(text) ? "Required evidence is pending" : "Supporting record") };
}

export function describeReview(docs: RawDocument[]): string {
  const facts = docs.filter((doc) => !isPolicy(getText(doc))).flatMap(extractFacts);
  const conflict = (["cgpa", "backlogs", "attendance", "branch", "offers"] as const).some((attribute) =>
    new Set(facts.filter((fact) => fact.attribute === attribute).map((fact) => fact.value)).size > 1);
  return conflict
    ? "Records disagree. Ask the placement office to confirm the authoritative record."
    : "A required policy or student record is missing, pending, or unresolved. Ask a reviewer to confirm it.";
}
