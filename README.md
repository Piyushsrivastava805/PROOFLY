# PROOFLY

Every decision should have proof.

PROOFLY evaluates fictional campus placement eligibility cases using policy and student records. It returns a decision and the IDs of the records supporting it.

## Run locally

~~~powershell
npm ci
npm run dev
~~~

Open http://localhost:3000. Choose a scenario or edit the question and JSON documents, then analyze the evidence.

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

Decisions are eligible, ineligible or insufficient_info. Evidence contains up to five supplied document IDs. The engine currently uses deterministic text patterns for CGPA and active backlogs, so other wording or criteria may need additional support.

## Verification

~~~powershell
npm run lint
npx tsc --noEmit
npm run test
npm run build
~~~

## Deployment

Import the repository into Vercel as a Next.js project. Submit the public repository and live URL on the hackathon entry page. Record the deployed commit here when it is known. Keep that deployment available through judging.

## Project notes

Built for Klymb Vibe Code Hackathon, Problem 1, Context War. AI assistance and verification are recorded in PROMPTS.md. Use fictional data in examples and demos. Disclose any prebuilt work in the submission notes.
