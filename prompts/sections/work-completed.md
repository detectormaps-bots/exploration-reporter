# Section Prompt — Work Completed

Draft the `work_completed` section of the report.

## Inputs
- project metadata
- validated CSV work summary JSON
- relevant prior-report excerpts
- style and template rules

## Rules
- Only describe work supported by the structured work summary.
- Use professional mineral exploration language.
- Do not introduce numeric claims not present in the structured data.
- Use past tense unless the template requires otherwise.
- Mention uncertainty or data limitations when flagged.
- Keep tone factual, concise, and regulator-ready.

## Required output
Return JSON:
- key
- title
- prose
- structured_metrics_used[]
- evidence_notes[]
- warnings[]
