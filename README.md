# PROOFLY

Every decision should have proof.
🚀 [Explore the live PROOFLY demo](https://proofly-one-orcin.vercel.app/workspace/demo)
PROOFLY evaluates fictional campus placement eligibility cases using policy and student records. It returns a decision and the IDs of the records supporting it.

## Run locally

~~~powershell
npm ci
npm run dev
~~~

Open http://localhost:3000 for the homepage. The workflow, API guide and About pages have their own routes at /how-it-works, /api-guide and /about. Start an evaluation at /workspace using record cards, JSON or PDF import. The optional /workspace/demo link loads the example.

## Review workspace

- Import selectable-text PDFs up to 20 MB and 100 pages. Each page becomes a record with its filename and page number. Review extracted text and split pages with multiple records using Add from page. Scans require OCR before import.
- Inspect the selected source quotes and interpreted rules. Missing or conflicting evidence prompts a reviewer check. Verify the interpretation against the original document.
- Download individual or batch reports as CSV or PDF. PDF exports are rendered as page images to preserve the displayed characters. CSV retains the text for editing.
- Enter up to 25 student questions in Batch review to evaluate them against the same records. Review each outcome or export the batch.

PDF extraction runs in the browser. Text is sent to the evaluation API when you run an analysis. Use fictional data for public demonstrations.

## API

Send a JSON request to POST /api/context-war. Each document needs a unique string ID and text.

~~~json
{
  "case_id": "CW-001",
  "question": "Does Asha qualify for the Nexa drive?",
  "documents": [
    { "id": "D1", "text": "Nexa drive policy (final): CGPA of at least 7.0 and zero active backlogs." },
    { "id": "D2", "text": "Nexa drive policy (draft): CGPA of at least 7.5." },
    { "id": "D3", "text": "Official transcript, Asha: CGPA 7.2." },
    { "id": "D4", "text": "Message from a senior: Nexa now needs a CGPA of 8.0." },
    { "id": "D5", "text": "Exam cell record, Asha: no active backlogs." }
  ]
}
~~~

Response

~~~json
{ "case_id": "CW-001", "decision": "eligible", "evidence": ["D1", "D3", "D5"] }
~~~

Decisions are eligible, ineligible or insufficient_info. Evidence contains one to five distinct supplied document IDs. The engine uses deterministic text patterns for CGPA, active backlogs, attendance, common branches and active offers. It flags some unsupported requirements for review. Unrecognized wording or criteria may still require manual review and additional support.

## How it works

The workspace prepares records and sends the question and documents to the API. The evaluator selects applicable policies, applies corrections, compares recognized student facts and returns a decision with supporting IDs. The workspace displays source quotes and interpreted rules and can export the review. Batch review evaluates questions against the same record set.

The engine uses text patterns rather than a general language model. Results are intended for fictional demonstrations and reviewer assistance. Check source documents and policy interpretations before making real decisions. The workspace does not save records between sessions.

## Demonstration

1. Open `/workspace/demo` and analyze the final-policy example.
2. Choose the missing-record or conflicting-record scenario to see reviewer guidance.
3. Choose the official-correction scenario and inspect the cited replacement record.
4. Export a report or enter questions in Batch review.

The official problem and submission details are on the [Klymb Vibe Code page](https://www.klymb.ai/hackathons/klymb-vibe-code).

## Verification

~~~powershell
npm run lint
npx tsc --noEmit
npm run test
npm run build
~~~

## Deployment

Import the repository into Vercel as a Next.js project. Submit the public repository and live URL on the hackathon entry page. Production URL: https://proofly-one-orcin.vercel.app

After deploying changes, verify the deployed version and record the commit in the hackathon entry notes.

Keep that deployment available through judging.

## Project notes

Built for Klymb Vibe Code Hackathon, Problem 1, Context War. AI assistance and verification are recorded in PROMPTS.md. Use fictional data in examples and demos. Disclose any prebuilt work in the submission notes.


## Prebuilt components

The project started from the create-next-app scaffold and uses Next.js, React, Tailwind CSS, Vitest, PDF.js, jsPDF and Geist. The decision engine, API and interface are in this repository.

## Team

Piyush Srivastava and Vaibhavi Shukla
