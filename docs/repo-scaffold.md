# Suggested Repo Scaffold

```text
ai-exploration-reporter/
├── apps/
│   ├── web/
│   └── api/
├── workers/
│   ├── ingestion/
│   ├── generation/
│   ├── docx/
│   └── gis/
├── packages/
│   ├── shared-types/
│   ├── prompt-registry/
│   ├── template-engine/
│   └── ui/
├── docs/
├── prompts/
│   ├── outline/
│   ├── sections/
│   └── critique/
├── schemas/
├── templates/
│   └── default-docx/
├── tasks/
└── tests/
    ├── unit/
    ├── integration/
    ├── prompt/
    └── regression/
```

## Suggested ownership
- `apps/web`: upload, review UI, admin, billing screens
- `apps/api`: auth, projects, job orchestration, usage endpoints
- `workers/ingestion`: parse reports, validate CSVs, retrieval ingestion
- `workers/generation`: outline, drafting, critique
- `workers/docx`: rendering and export
- `workers/gis`: future figure generation
