# First Sprint Backlog

## Sprint goal
Reach a thin vertical slice:
upload files -> parse CSV -> build outline -> draft one section -> export a simple DOCX.

## Epic 1 — Project setup
- [ ] Create monorepo
- [ ] Add shared TypeScript types package
- [ ] Add Python worker skeletons
- [ ] Add environment management
- [ ] Add linting and formatting
- [ ] Add prompt version registry folder

## Epic 2 — Upload flow
- [ ] Create project model
- [ ] Add file upload endpoint
- [ ] Store files in object storage
- [ ] Save file metadata in database
- [ ] Tag uploads by type: prior_report, csv, logo, template, guidance

## Epic 3 — CSV summary
- [ ] Define accepted CSV schemas
- [ ] Validate headers and required fields
- [ ] Compute metrics
- [ ] Emit `csv-work-summary` JSON
- [ ] Save data quality flags

## Epic 4 — Retrieval
- [ ] Extract text from prior reports
- [ ] Chunk reports
- [ ] Add metadata tags
- [ ] Store embeddings/index
- [ ] Create per-section retrieval function

## Epic 5 — First-generation path
- [ ] Generate outline JSON
- [ ] Draft `work_completed` section
- [ ] Run critique pass
- [ ] Save section provenance
- [ ] Render simple DOCX export

## Definition of done
- one test project can run end to end
- output has no unsupported numbers
- output section is regenerable
- output DOCX includes company name and logo placeholder
