# AI Exploration Report Generator — Starter Pack

This folder gives you a practical starting point for building the product in VS Code.

## Included
- `docs/implementation-plan.md` — high-level implementation brief
- `docs/product-requirements.md` — MVP scope and acceptance criteria
- `docs/prompt-contracts.md` — AI pipeline contracts
- `docs/repo-scaffold.md` — recommended repository layout
- `tasks/first-sprint-backlog.md` — first build sprint
- `schemas/*.schema.json` — starter JSON schemas
- `prompts/*` — starter prompts for outline, section drafting, and critique
- `.env.example` — initial environment variables
- `package.json` — starter monorepo scripts

## Suggested first steps
1. Create a repo and copy these files in.
2. Start with one jurisdiction and one report type.
3. Implement CSV ingestion before report drafting.
4. Generate JSON structures before prose.
5. Render to DOCX only after section content is stable.

## First implementation order
1. project setup
2. file upload + storage
3. CSV parser and summary schema
4. prior-report ingestion and chunking
5. outline generation
6. section drafting
7. critique pass
8. DOCX export
9. review UI
10. cost/provenance tracking
