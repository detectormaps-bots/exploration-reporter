# Section Critique Prompt

Review a generated report section against its sources and rules.

## Checks
- unsupported claims
- unsupported numeric values
- wrong tenement, project, or reporting year
- contradiction with structured inputs
- missing required content
- speculative geological interpretation stated as fact

## Output
Return JSON:
- passed
- issues[]
  - severity
  - type
  - message
- suggested_revision
