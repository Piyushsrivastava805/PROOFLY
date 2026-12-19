export type Decision =
  | "eligible"
  | "ineligible"
  | "insufficient_info";

export interface RawDocument {
  id: string;
  [key: string]: unknown;
}

export interface EvaluationRequest {
  caseId: string;
  question: string;
  documents: RawDocument[];
}

export interface EvaluationResult {
  decision: Decision;
  evidence: string[];
}

export interface Fact {
  subject: string;
  attribute: string;
  value: string | number | boolean;
  sourceId: string;
}

export interface PolicyRule {
  attribute: string;
  operator: ">=" | "<=" | ">" | "<" | "==" | "!=";
  value: string | number | boolean;
  sourceId: string;
}