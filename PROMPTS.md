# PROOFLY — AI Usage Log

## AI Tools Used
- ChatGPT (GPT-6)

## Purpose
AI assistance is being used for project planning, understanding the hackathon requirements, technical guidance, implementation support, debugging, and testing.

## Development Log

### 1. Project Planning
- Discussed the Context War problem statement.
- Planned PROOFLY as an evidence-based student eligibility decision engine.
- Selected Next.js, TypeScript, and Tailwind CSS.

### 2. Development Environment
- Received guidance for setting up Node.js, npm, Git, and Next.js.
- Created the initial Next.js application.
- Initialized Git and connected the project to GitHub.

### 3. Problem Analysis
- Analysed the official Context War requirements.
- Identified policy precedence, official corrections, disqualifiers, missing information, and equal-authority conflicts.
- Analysed the evidence scoring formula and citation restrictions.

## Testing and Corrections
Implementation and testing entries will be added as development progresses.

## Note
This log will be updated throughout development to accurately document AI assistance, prompts, generated code, testing, failures, and corrections.

## 2026-12-19 — Context War Engine Development

- Reviewed the official Problem 1 screenshot and extracted the confirmed requirements.
- Confirmed API endpoint: POST /api/context-war.
- Confirmed decision values and evidence constraints.
- Designed structured TypeScript types for flexible document processing.
- Next: implement deterministic evidence analysis, policy precedence, conflict resolution, and minimum evidence selection.
- AI assistance: ChatGPT.

## 2026-12-19 — Initial Decision Engine

- Implemented deterministic document text extraction.
- Added preliminary CGPA and active-backlog rule extraction.
- Added draft-policy filtering and correction-reference handling.
- Added eligibility, ineligibility, and insufficient-information outcomes.
- Evidence selection is currently preliminary and requires further testing.
- AI assistance: ChatGPT.
## 2026-12-19 — API Integration

- Connected POST /api/context-war to the decision engine.
- Added request validation and support for caseId/case_id.
- Added duplicate document ID validation.
- Added evidence output validation.
- AI assistance: ChatGPT.
## 2026-12-19 � Automated Testing and Engine Corrections

- Installed Vitest 3.2.7 for automated testing.
- Created six decision-engine tests covering the official demo, draft/final policy precedence, disqualifiers, missing evidence, conflicting records, and official corrections.
- Initial test run exposed three failures.
- Used test results to correct CGPA rule extraction, evidence selection, and correction handling.
- Re-ran the suite successfully: 6/6 tests passed.

## 2026-12-19 � Backend Verification

- Verified ESLint successfully.
- Verified TypeScript with `npx tsc --noEmit`.
- Verified the Next.js production build successfully.
- Confirmed the API route is included in the production build.
- AI assistance: ChatGPT.

## 2026-12-19 — Frontend Verification

- Reviewed the existing PROOFLY homepage and metadata changes. The homepage uses React state for the question, JSON documents, loading, errors, and the decision report.
- Confirmed the demo documents and API integration are present. In the local browser, the demo returned eligible with D1, D3, and D5; malformed JSON displayed an error. Restored the demo input afterward.
- ESLint and all six Vitest tests passed. The initial TypeScript check could not write its incremental cache due to folder permissions; `npx tsc --noEmit --incremental false` passed. The production build passed.
- Vercel deployment and verification remain pending. The complete official problem statement still needs to be checked.
- AI assistance: ChatGPT (Codex).

## 2026-12-19 — Functional review

- Compared the implementation with the published Context War requirements and submission fields.
- Corrected drive selection, draft handling, student matching and treatment of unofficial records and draft corrections.
- Added review guidance for some unsupported policy requirements and regression tests for the corrected cases.
- Prevented edits during PDF extraction and retained batch questions when documents change. Stale batch results are hidden when the record set changes.
- Checked the production preview with eligible, missing-record and batch examples. Added direct API response tests and documented the evaluator's scope and demo workflow.
- AI assistance: ChatGPT (Codex). These changes require a new commit and deployment.
- Follow-up: `npx tsc --noEmit` also passed after the project cache write was permitted.


## 2026-12-19 — Official Contract and Dashboard

- Checked the updated Klymb Problem 1 page for the request, response, evidence rules and judging schedule.
- Added the required case_id to API responses.
- Updated the decision logic to prefer final policies, exclude common forms of unofficial messages, cite pending notices and check for proven disqualifiers.
- Added dashboard scenarios for disqualification, missing records, conflicts and corrections. The report now displays the submitted text of cited records.
- Added five regression cases. All 11 tests passed, along with ESLint and TypeScript using --incremental false.
- Replaced the starter README with setup, API and deployment guidance.
- AI assistance: ChatGPT (Codex).


- Added a workflow illustration and case ID display to the dashboard.
- Verified the missing-record and correction scenarios in the local browser, then restored the main demo.
- Re-ran ESLint, TypeScript, all 11 tests and the production build successfully after the dashboard changes.

## 2026-12-19 — Vercel Deployment

- Imported the existing GitHub repository into Vercel and deployed main at f8181f1.
- Vercel reported the production deployment ready at https://proofly-one-orcin.vercel.app.
- Checked the live dashboard. The default demo returned eligible with D1, D3 and D5. The missing-record scenario returned insufficient_info and cited the pending notice.
- AI assistance: ChatGPT (Codex), with the project owner completing GitHub installation and identity verification.


## 2026-12-19 — Homepage and Workspace

- Added a public homepage with navigation, an explanation of the workflow and an About section.
- Moved evaluation into a workspace that starts blank. Added record cards, JSON input and eight optional demo scenarios.
- Improved handling of named student records and CGPA comparisons. Added eight regression tests, including a packet of 30 records.
- Verified the homepage, blank workspace, demo link and cutoff scenario in the local browser.
- ESLint, TypeScript, all 19 tests and the production build passed.
- AI assistance: ChatGPT (Codex). The new changes are local until committed and deployed.


## 2026-12-19 — Final Requirements Review

- Rechecked the official Context War example, response fields, evidence rules and submission checklist.
- Sent the fictional official example to the live API on the deployed version. It returned CW-001, eligible and D1/D3/D5 without sign-in.
- Corrected evidence selection for missing and conflicting records. Added handling for shared records, drive policies and correction references.
- Added API input validation and eight regression tests for evidence selection and the response contract.
- Added an API guide and clearer decision summaries with a JSON copy control.
- Verified 27 tests, ESLint, TypeScript and the production build. Previewed the missing-record report and JSON copy control locally.
- The latest changes still need a commit, deployment and live verification.
- AI assistance: ChatGPT (Codex).

## 2026-12-19 — Review workspace expansion

- Added browser-based PDF text extraction with source filenames and page numbers. Scanned documents need OCR before import.
- Added source quotes, interpreted rules, reviewer guidance, CSV and PDF report downloads, and batch evaluation against shared records.
- Added the team credit and a compact homepage navigation menu.
- Extended deterministic checks for attendance, common branches and active offers, with regression tests.
- AI assistance: ChatGPT (Codex).

## 2026-12-19 — Page navigation and performance

- Moved the workflow, API guide and About content to dedicated pages with a shared navigation header.
- Made the workspace and demo static routes and added prefetching for the navigation pages. Existing demo links redirect to the new demo route.
- Updated the visual styling and added copy controls to API examples.
- AI assistance: ChatGPT (Codex).
