CREATE TABLE IF NOT EXISTS projects (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name        TEXT NOT NULL,
  tenement_id TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  report_type  TEXT NOT NULL DEFAULT 'annual',
  commodity   TEXT,
  status      TEXT NOT NULL DEFAULT 'draft',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS uploaded_files (
  id            TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id    TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  file_type     TEXT NOT NULL,
  original_name TEXT NOT NULL,
  storage_url   TEXT NOT NULL,
  parsed_status TEXT NOT NULL DEFAULT 'pending',
  size_bytes    BIGINT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE uploaded_files ADD COLUMN IF NOT EXISTS schema_json JSONB;
ALTER TABLE uploaded_files ADD COLUMN IF NOT EXISTS work_summary_json JSONB;

CREATE TABLE IF NOT EXISTS report_jobs (
  id                   TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id           TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  status               TEXT NOT NULL DEFAULT 'queued',
  model_profile        TEXT NOT NULL DEFAULT 'balanced',
  estimated_cost_cents INTEGER,
  actual_cost_cents    INTEGER,
  output_docx_url      TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS report_sections (
  id               TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  report_job_id    TEXT NOT NULL REFERENCES report_jobs(id) ON DELETE CASCADE,
  section_key      TEXT NOT NULL,
  title            TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'pending',
  content_markdown TEXT,
  provenance_json  JSONB,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
