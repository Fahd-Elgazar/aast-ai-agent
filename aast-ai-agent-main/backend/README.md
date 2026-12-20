# Advisor API

The production entry point is `orchestrator.js`. It coordinates deterministic routing, Neo4j context, Qdrant retrieval, program recommendations, conversation persistence, and optional model synthesis.

## Commands

```powershell
npm ci
npm start
npm run test:routing
```

Copy `.env.example` to `.env` and replace the required placeholders before starting outside Docker.

## Grade-based course advising (demo data)

Personal questions such as "Should I take Deep Learning next semester?" or
"What courses should I take next semester based on my grades?" are answered by
`services/advisingService.js` before the general router (route `ADVISING`).
It reads the student's transcript from `config/advising/students.json` (fictional
records), checks `config/advising/offerings.json` (fictional Spring 2027
offerings) for prerequisite minimum grades, GPA thresholds and the credit-load
policy, and returns a plan with reasons and alternatives. No LLM is used, and
the humanizer leaves these answers verbatim.

- Student: the logged-in student's ID, a 9-digit ID in the question, or the
  demo student 231000101 (Intelligent Systems, D in Machine Learning, GPA 2.3). 231000102 is a
  strong student, 231000103 is on academic warning.
- REST: `GET /api/advising/students/:id/record`, `GET /api/advising/students/:id/advice?course=deep%20learning`.
- Off switch: `ADVISING_ENABLED=false`. Test: `npm run test:advising`.
