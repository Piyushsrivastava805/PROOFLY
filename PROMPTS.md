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
