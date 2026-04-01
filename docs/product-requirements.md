# Product Requirements — MVP

## Goal
Build a web application that drafts Australian mineral exploration reports from:
- prior reports
- current-year exploration CSVs
- template/formatting inputs
- company branding

## Primary user
Geologist or exploration manager preparing annual/activity-style reports.

## MVP user flow
1. Create project.
2. Select jurisdiction and report type.
3. Upload prior reports.
4. Upload current-year CSVs.
5. Upload logo and optional template instructions.
6. Generate outline.
7. Generate draft sections.
8. Review flagged issues.
9. Export DOCX.

## Must-have features
- Project dashboard
- File upload and storage
- CSV validation and work-summary extraction
- Prior-report retrieval
- Section-by-section drafting
- DOCX generation
- Logo/header/footer support
- Generation cost estimate
- Section provenance display
- Human review workflow

## Non-goals for MVP
- Full GIS figure rendering
- Offline/local-only deployment
- Fine-tuned geology model
- Full multi-jurisdiction automation on day one

## Acceptance criteria
- User can upload prior reports and CSVs
- System produces a structured outline
- System drafts all required sections
- Generated numbers come from structured sources only
- User can export a formatted DOCX
- Report sections can be regenerated independently
- User can see warnings for unsupported or missing content

## Risks
- messy CSVs
- formatting drift in DOCX
- weak retrieval quality
- hallucinated geological claims
- incorrect tenement/year carryover from prior reports

## Guardrails
- fail closed on unsupported numbers
- use schema validation at every pipeline step
- use critique pass before export
- preserve provenance per section
