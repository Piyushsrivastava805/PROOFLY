export type WorkspaceDocument = {
  id: string;
  text: string;
  sourceName?: string;
  page?: number;
};

export type WorkspaceResult = {
  case_id: string;
  decision: "eligible" | "ineligible" | "insufficient_info";
  evidence: string[];
};

export type ReviewCase = {
  question: string;
  result: WorkspaceResult;
  documents: WorkspaceDocument[];
};

export type EvidenceDetail = {
  id: string;
  source: string;
  page?: number;
  quote: string;
  rule: string;
};
