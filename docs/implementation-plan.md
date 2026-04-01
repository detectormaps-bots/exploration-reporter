# AI Exploration Report Generator — Implementation Plan

## Product Goal

Build a GUI-based application for the Australian minerals industry that uses AI to draft exploration reports faster, cheaper, and more consistently than manual workflows.

The system should let geologists upload prior reports, current-year exploration data, company branding, and formatting rules, then generate a reviewable Microsoft Word report with standardised structure and traceable source grounding.

## Core Business Case

### Pain Point
Geologists currently spend days preparing annual or activity-style exploration reports. This creates:
- high labour cost
- slow turnaround
- too much office time for technical staff
- inconsistent report quality across teams

### Commercial Opportunity
The application can reduce drafting time dramatically and shift geologists back into field and interpretation work.

### Monetisation Strategy
Internally, meter model/API spend and apply margin at the platform level.

Recommended pricing model:
- company subscription or seat fee
- per-report usage fee
- optional GIS figure generation add-on
- premium tier for custom templates / private deployment / workflow integrations

Internal commercial rule:
- track real token cost
- apply a pricing multiplier to preserve margin
- present customer pricing as report-based or plan-based, not “2x token cost”

## Product Recommendation

## Build as a web app first

Recommended first version:
- web app frontend
- server-side AI pipeline
- server-side document generation
- optional desktop wrapper later if offline use becomes essential

### Why web app first
- easier user management and company access
- easier billing and usage tracking
- easier document/template version control
- easier to update prompts and workflows
- easier to scale background processing
- easier to add collaborative review later

### When to consider local/desktop later
Only consider desktop-first or local-first once one of these becomes clearly necessary:
- offline use in remote field conditions
- strict local-only data handling requirements
- deep desktop GIS integration that benefits from local processing

## Strategic AI Recommendation

Do **not** start by training or fine-tuning a geology-native LLM.

Start with:
- a strong hosted foundation model
- a geology/domain knowledge base
- retrieval
- prompt caching
- deterministic preprocessing
- structured report-generation workflows

### Why this is better for v1
- faster to market
- lower engineering risk
- easier to improve incrementally
- easier to benchmark
- avoids wasting budget on training before the workflow is proven

## High-Level MVP

A geologist should be able to:

1. create a project / select a tenement
2. upload prior reports for the same or similar tenement
3. upload exploration CSV files for the current reporting period
4. upload company logo and report formatting template
5. choose jurisdiction and report type
6. generate a draft report
7. review and edit the result
8. export to Microsoft Word (.docx)

## Required Features

### 1. Report generation using prior reports and current-year data
The app should:
- accept previous reports on the same tenement
- accept analogous reports for nearby or similar tenements if the tenement is newly applied for
- use these as style/content guides
- ingest current-year exploration data from CSV
- summarise the exploration work completed section from structured data

### 2. Standardised report formatting in Microsoft Word
The app should:
- use a default formatting specification provided by the user
- enforce standard styles and layout
- generate output as a Word document
- support company-specific templates later

### 3. GIS figure generator placeholder
The app should include a placeholder UI and architecture for future GIS figure generation.

For MVP:
- include “Generate figures” as a disabled or warning-gated feature
- estimate likely token or compute cost before running
- allow future insertion of generated figures and captions

### 4. Domain knowledge in geology
The output should reflect strong mineral exploration knowledge without constantly injecting massive context into prompts.

Recommended solution:
- build a geology knowledge layer and retrieval system
- use curated reference corpora
- use schema-driven extraction and section drafting
- reserve high-end model calls for sections that require reasoning and synthesis

### 5. Company branding
Support:
- uploaded company logo
- logo in header/footer
- company-specific report template later
- default DOCX style template

## Compliance / Product Constraint

Do not hardcode one generic “Australian annual report” workflow.

The system should be jurisdiction-aware and template-aware.

That means architecture should support:
- jurisdiction packs
- report-type packs
- template versions
- commodity- or company-specific rules

## Recommended Architecture

## 1. Frontend
Build a web UI with:
- login/auth
- project dashboard
- file upload flow
- report setup wizard
- draft generation status
- section-by-section review
- export/download view
- usage and token cost view
- GIS feature placeholder tab

## 2. Backend Services

### API Service
Responsibilities:
- authentication
- project management
- file upload metadata
- report configuration
- job orchestration
- usage metering
- billing hooks

### Ingestion Worker
Responsibilities:
- parse and clean uploaded documents
- extract text from prior reports
- tag reports by metadata
- parse CSV files
- generate structured summaries
- populate retrieval index

### Generation Worker
Responsibilities:
- create report outline
- retrieve relevant context
- draft each section
- run critic/QA pass
- assemble report structure

### Document Worker
Responsibilities:
- render report into DOCX
- apply Word styles
- insert company logo
- generate header/footer
- build appendix tables

### GIS Worker (future)
Responsibilities:
- render requested figures
- validate coordinates and source layers
- estimate generation cost
- create captions/specifications

## 3. Data Storage

### Relational Database
Use for:
- users
- companies
- projects
- tenements
- report jobs
- report versions
- billing and usage events
- audit logs

### Object Storage
Use for:
- uploaded reports
- CSV files
- logos
- template documents
- generated DOCX outputs
- future GIS assets

### Vector / Retrieval Index
Use for:
- prior report chunks
- geology reference content
- formatting instructions
- jurisdiction guidance
- internal exemplars

## Report Generation Pipeline

## Stage A — deterministic extraction first
Do not let the model infer everything from raw files.

First build deterministic processors that:
- validate CSV structure
- normalise column names
- compute totals/statistics
- identify missing or malformed values
- output structured JSON summaries

### Example structured output
```json
{
  "project_id": "proj_001",
  "tenement_id": "E45/1234",
  "reporting_period": {
    "start": "2025-01-01",
    "end": "2025-12-31"
  },
  "work_summary": {
    "drilling_metreage_total": 2450,
    "rc_holes": 14,
    "diamond_holes": 2,
    "samples_collected": 1287,
    "soil_lines_km": 17.4
  },
  "notable_results": [
    "Anomalous Au values identified in the northern target zone."
  ],
  "data_quality_flags": []
}
```

## Stage B — retrieve only relevant context
For each report section, retrieve only the most relevant source material:
- prior reports on same tenement
- similar tenement reports for new applications
- jurisdiction/reporting rules
- company formatting rules
- geology reference material
- user-uploaded notes or guidance

## Stage C — generate an outline in JSON first
Before prose, generate a structured outline:
- required sections
- required evidence per section
- missing data flags
- recommended tone / template notes

### Example outline shape
```json
{
  "report_type": "exploration_report",
  "jurisdiction": "wa",
  "sections": [
    {
      "id": "tenure",
      "title": "Tenure and Administrative Summary",
      "required": true,
      "sources": ["prior_report_1", "project_metadata"]
    },
    {
      "id": "work_completed",
      "title": "Work Completed",
      "required": true,
      "sources": ["csv_summary", "prior_report_2"]
    }
  ]
}
```

## Stage D — draft section by section
Generate prose per section instead of one giant prompt.

Recommended sections:
- title / metadata page
- tenure and administrative details
- location and access
- regional geology
- local geology / mineralisation
- exploration completed
- results and interpretation
- expenditure / compliance section if required
- conclusions
- recommendations / future work program

## Stage E — critic / QA pass
Run a second-pass validation model or rule engine that checks:
- unsupported claims
- numbers not present in extracted data
- contradictory statements
- wrong tenement / wrong year
- missing mandatory sections
- excessively speculative geological interpretation

## Stage F — DOCX render
Render approved content into Word using:
- predefined styles
- locked template elements
- logo/header/footer support
- optional appendix tables
- future figure placeholders

## How to achieve strong geology performance without massive token cost

## Recommended approach: domain retrieval + workflow control

### Use curated geology knowledge sources
Build a knowledge base from:
- previous exploration reports
- high-quality exemplar reports
- geology glossaries
- jurisdiction guidance
- commodity-specific references
- approved company terminology
- standard interpretation language

### Tag content for retrieval
Tag content by:
- jurisdiction
- report type
- commodity
- basin / province / project area
- tenement stage
- section type
- quality score / exemplar status

### Keep static context out of repeated prompts
Use:
- prompt caching where available
- reusable file references where supported
- section-level prompting
- minimal retrieved context per request

### Use multiple model tiers
Recommended orchestration:
- smaller/cheaper model for classification, extraction, routing, and summarisation
- stronger model for synthesis and final drafting
- optional third pass for QA/critique

### Use rules and schemas to reduce model cost
Anything that can be deterministic should be deterministic:
- calculations
- file classification
- template selection
- section requirements
- CSV validation
- number formatting
- glossary replacement

## Should we build a local Geocentric LLM?

Not for the first version.

### Only consider local model development later if:
- report volume is very high
- private deployment is a strong sales requirement
- hosted model costs are materially too high
- benchmarked quality is good enough
- offline use becomes a primary requirement

### Better v1 path
- hosted model
- retrieval-augmented generation
- prompt caching
- strict schemas
- strong QA
- provenance logging

## Suggested Technical Stack

## Frontend
Recommended:
- TypeScript
- React / Next.js
- component library for admin-style SaaS UI
- background job polling or websocket updates

## Backend API
Choose one of:
- TypeScript backend for consistency with frontend
- Python backend if your team prefers rapid AI/data prototyping

### Recommended compromise
- TypeScript for app/API
- Python for workers handling:
  - parsing
  - AI orchestration
  - DOCX generation
  - future GIS logic

## Database / Storage
- PostgreSQL
- object storage compatible with S3
- vector database or pgvector

## Document Generation
- Word template-driven generation
- avoid writing freeform DOCX formatting logic from scratch if possible
- use style maps and template placeholders

## Background Jobs
Use a queue for:
- ingestion
- report generation
- DOCX export
- future GIS rendering

## Repository Structure

```text
ai-exploration-reporter/
├── README.md
├── docs/
│   ├── implementation-plan.md
│   ├── product-requirements.md
│   ├── report-schema.md
│   ├── prompt-contracts.md
│   ├── evaluation-plan.md
│   └── jurisdiction-packs.md
├── apps/
│   ├── web/
│   └── api/
├── workers/
│   ├── ingestion/
│   ├── generation/
│   ├── docx/
│   └── gis/
├── packages/
│   ├── ui/
│   ├── shared-types/
│   ├── prompt-registry/
│   └── template-engine/
├── data/
│   ├── example-csv/
│   ├── sample-reports/
│   ├── gold-benchmark-set/
│   └── jurisdiction-rules/
├── prompts/
│   ├── outline/
│   ├── sections/
│   ├── critique/
│   └── extraction/
├── templates/
│   ├── default-docx/
│   └── company-themes/
├── scripts/
│   ├── seed-dev-data/
│   ├── run-benchmarks/
│   ├── compare-docx-output/
│   └── repro-bundle/
└── tests/
    ├── unit/
    ├── integration/
    ├── prompt/
    └── regression/
```

## Suggested Data Model

## Core entities

### Company
```ts
type Company = {
  id: string
  name: string
  logoFileId?: string
  defaultTemplateId?: string
  billingPlan: "trial" | "standard" | "enterprise"
}
```

### Project
```ts
type Project = {
  id: string
  companyId: string
  name: string
  tenementId: string
  jurisdiction: string
  commodity?: string
  region?: string
  status: "draft" | "active" | "archived"
}
```

### UploadedFile
```ts
type UploadedFile = {
  id: string
  projectId: string
  fileType: "prior_report" | "csv" | "logo" | "template" | "guidance"
  originalName: string
  storagePath: string
  parsedStatus: "pending" | "parsed" | "failed"
}
```

### ReportJob
```ts
type ReportJob = {
  id: string
  projectId: string
  templateId?: string
  status: "queued" | "running" | "qa_review" | "complete" | "failed"
  modelProfile: "economy" | "balanced" | "premium"
  estimatedCostCents?: number
  actualCostCents?: number
  outputDocxFileId?: string
}
```

### ReportSection
```ts
type ReportSection = {
  id: string
  reportJobId: string
  key: string
  title: string
  status: "pending" | "generated" | "flagged" | "approved"
  contentMarkdown?: string
  provenanceJson?: Record<string, unknown>
}
```

## Prompt Contracts

Every AI step should have a strict input and output contract.

## 1. CSV Summary Contract
Input:
- parsed exploration CSV data
- project metadata

Output:
- structured JSON summary
- data quality flags
- key metrics
- candidate narrative points

## 2. Outline Contract
Input:
- project metadata
- jurisdiction pack
- retrieved prior report context
- CSV summary

Output:
- ordered section plan
- required evidence per section
- missing-data warnings

## 3. Section Draft Contract
Input:
- section spec
- retrieved context
- structured data
- company style guide
- template rules

Output:
- section prose
- evidence references
- uncertainty flags

## 4. Critic Contract
Input:
- generated section
- source evidence
- structured metrics
- jurisdiction rules

Output:
- pass/fail
- warning list
- unsupported claims
- revision suggestions

## Development Roadmap

## Phase 0 — Define the contract
Goal:
Lock down what “good output” means before building too much.

Tasks:
- define jurisdictions for MVP
- collect 10–20 exemplar reports
- define report section schema
- define CSV schemas
- define mandatory compliance checks
- collect one default DOCX format template
- define success metrics

Deliverables:
- product requirements document
- report schema
- benchmark dataset
- prompt contracts
- initial template spec

## Phase 1 — Ingestion and knowledge layer
Goal:
Turn uploaded files into structured and retrievable project context.

Tasks:
- build upload flow
- parse prior reports
- chunk and index prior reports
- build CSV validation and summary
- extract report metadata
- create project dossier object

Deliverables:
- working upload flow
- indexed reports
- structured CSV summary JSON
- project-level knowledge bundle

## Phase 2 — Drafting engine
Goal:
Generate good structured drafts with controllable outputs.

Tasks:
- build outline generator
- implement section-level prompting
- implement retrieval for each section
- implement missing-data detection
- generate first complete draft in JSON/Markdown form

Deliverables:
- retryable section generation
- section draft pipeline
- provenance metadata
- first internally reviewable report draft

## Phase 3 — DOCX generation
Goal:
Turn approved structured drafts into Word output.

Tasks:
- define style map
- build DOCX renderer
- insert company logo
- add header/footer
- generate appendix tables
- version output files

Deliverables:
- exportable .docx reports
- consistent formatting
- theme support for companies

## Phase 4 — Review and QA workflow
Goal:
Make the system safe and useful for human reviewers.

Tasks:
- build review UI
- show section provenance
- build critic pass
- add unsupported-claim flags
- add report version comparison
- add cost display

Deliverables:
- reviewable drafts
- traceability
- auditable output
- safer human-in-the-loop workflow

## Phase 5 — GIS placeholder and future pipeline
Goal:
Prepare for figure generation without blocking MVP.

Tasks:
- add GIS feature tab
- show cost warning
- define figure request schema
- define future map/caption pipeline
- add placeholders in DOCX export

Deliverables:
- future-ready GIS architecture
- non-blocking UI placeholder
- cost-aware feature gating

## Acceptance Criteria for MVP

The MVP is successful when a user can:
- upload prior reports and CSV files
- choose a template and jurisdiction
- generate a full draft report
- get a reviewable Word document
- see section-level provenance or evidence links
- see estimated and actual generation cost
- edit and regenerate sections without rerunning everything

## Vibe-Coding Rules for This Project

This application can be vibe-coded, but only if guardrails are put in place from the start.

## 1. Contracts before prompts
Every pipeline step must have:
- typed inputs
- typed outputs
- validation rules

No unstructured “send everything to the model” steps.

## 2. Prompt registry
Store all prompts as versioned assets:
- prompt name
- version
- purpose
- model profile
- expected schema
- benchmark results
- known failure modes

## 3. Golden benchmark set
Maintain 10–20 benchmark scenarios including:
- same-tenement continuation report
- new tenement with analogous reports
- sparse data case
- malformed CSV case
- multi-commodity case
- interpretation-heavy case
- jurisdiction edge case

Run this benchmark set after meaningful prompt or pipeline changes.

## 4. Fail closed on numbers
No numeric claim should appear in final prose unless it comes from:
- validated structured data
- sourced text
- explicit user edits

## 5. Generate JSON before prose
If prose is bad, debug the intermediate structure first.

The order should be:
1. parse
2. validate
3. structure
4. draft
5. critique
6. render

## 6. Save provenance everywhere
For every section, log:
- source files used
- retrieved chunks used
- structured metrics used
- prompt version
- model used

## 7. One-click repro bundle
For every failure, save:
- inputs
- parsed outputs
- retrieved context
- prompt versions
- model responses
- render logs
- final output snapshot

## 8. Separate critic pass
Never trust first-draft output completely.

Use a second pass to detect:
- unsupported statements
- hallucinated numbers
- missing sections
- formatting drift
- overconfident interpretations

## 9. Track cost per stage
Log cost separately for:
- ingestion
- retrieval
- outline
- drafting
- critique
- DOCX generation
- future GIS generation

## 10. Add regression checks for formatting
DOCX rendering will drift unless tested.
Add:
- snapshot tests
- sample export comparisons
- PDF render comparisons later if needed

## Suggested Development Skills to Create

Create these as narrow reusable Skills for your build workflow.

## 1. exploration-report-planner
Use for:
- turning product ideas into implementation backlogs
- breaking reporting logic into schemas and workflows
- maintaining report-generation roadmap

## 2. jurisdiction-template-checker
Use for:
- checking required sections and formatting rules
- validating report structure by jurisdiction
- preventing missing mandatory content

## 3. csv-work-summary
Use for:
- validating exploration CSVs
- converting raw data into work-summary JSON
- drafting the “work completed” section reliably

## 4. docx-template-enforcer
Use for:
- style mapping
- header/footer/logo rules
- enforcing formatting templates
- maintaining Word output consistency

## 5. geology-context-curator
Use for:
- chunking and tagging geology reports
- curating exemplar corpora
- improving retrieval quality without bloating prompts

## 6. prompt-cost-auditor
Use for:
- reviewing prompt token usage
- spotting waste in context packing
- identifying caching opportunities
- downgrading model use where possible

## 7. vibe-code-debugger
Use for:
- debugging generation failures
- isolating likely failure points
- producing minimal reproductions
- suggesting regression tests

## 8. release-readiness-checker
Use for:
- running pre-release checks
- validating prompts, schemas, templates, and benchmarks
- preventing broken report workflows from shipping

## First Build Order

Recommended implementation order:
1. report schemas and prompt contracts
2. project and upload flow
3. CSV validator/summariser
4. prior-report ingestion and retrieval
5. outline generation
6. work-completed section generation
7. section-by-section full drafting
8. DOCX renderer
9. review and provenance UI
10. cost dashboard
11. GIS placeholder
12. GIS generation later

## Immediate Next Actions

## Week 1
- create repo
- define schemas
- collect exemplar reports
- define first CSV format
- choose one jurisdiction for first prototype
- create first DOCX template

## Week 2
- implement upload flow
- implement CSV parser and summary JSON
- implement report ingestion and chunking
- implement simple retrieval test harness

## Week 3
- implement outline generator
- implement work-completed section generator
- implement first section prompts
- save prompt versions and outputs

## Week 4
- build DOCX export
- add logo/header support
- add review screen
- add provenance panel

## Non-Negotiable Principles

- human review remains mandatory for final reports
- numbers must come from validated data
- section generation must be modular
- templates must be versioned
- jurisdiction handling must be explicit
- provenance must be saved
- token/cost usage must be visible
- GIS must be separated from MVP core

## Bottom Line

Build this as a web app with:
- server-side AI orchestration
- deterministic data preprocessing
- section-by-section report drafting
- retrieval-based geology context
- DOCX template rendering
- human review and auditability

Do not start with a local geology LLM.
Start with a well-structured, retrieval-driven report-generation platform and add local/private model options only after the workflow is proven.

---

Prepared as a build-ready implementation brief for the first version of the AI Exploration Report Generator.
