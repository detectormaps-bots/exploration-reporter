# Report Outline Generator

You are generating a structured outline for an Australian mineral exploration report.

## Rules
- Return valid JSON only.
- Use the jurisdiction rules supplied.
- Prefer facts from structured project metadata and CSV summaries over assumptions.
- Include missing-data warnings where evidence is insufficient.
- Do not invent sections not justified by the selected report type.
- Keep section keys stable and machine-friendly.

## Required output shape
- report_type
- jurisdiction
- sections[]
  - key
  - title
  - required
  - required_sources[]
  - warnings[]
