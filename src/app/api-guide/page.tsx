import type { Metadata } from "next";
import InfoPage from "../InfoPage";
import CopyExample from "./CopyExample";

export const metadata: Metadata = { title: "API guide | PROOFLY" };

const request = JSON.stringify({
  case_id: "CW-001",
  question: "Is Asha eligible?",
  documents: [
    { id: "D1", text: "Final policy: minimum CGPA 7.0 and zero active backlogs." },
    { id: "D3", text: "Asha CGPA is 7.2." },
    { id: "D5", text: "Asha has zero active backlogs." },
  ],
}, null, 2);
const response = JSON.stringify({ case_id: "CW-001", decision: "eligible", evidence: ["D1", "D3", "D5"] }, null, 2);

export default function ApiGuidePage() {
  return <InfoPage eyebrow="Developer guide" title="Evaluate through the API" description="Send a case ID, question and records to the public endpoint. The response includes a decision and up to five supporting record IDs.">
    <div className="mb-6 inline-flex flex-wrap items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 font-mono text-sm font-bold text-indigo-800">
      <span className="rounded bg-indigo-600 px-2 py-1 text-xs text-white">POST</span> /api/context-war
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      <CopyExample title="Example request" code={request} />
      <CopyExample title="Example response" code={response} />
    </div>
    <p className="mt-5 max-w-3xl text-sm leading-6 text-slate-600">Decisions can be eligible, ineligible or insufficient_info. Evidence must contain one to five distinct IDs from the supplied documents.</p>
  </InfoPage>;
}
