"""
CSV parser — validates and summarises exploration data CSVs.

Because every exploration company uses different column names,
this module uses AI-assisted schema detection to map columns
to a canonical work-summary schema before computing metrics.
"""

import json
import pandas as pd
import anthropic
from pydantic import BaseModel
from typing import Optional


class ColumnMapping(BaseModel):
    """Maps a user's CSV column name to a canonical field."""
    source_column: str
    canonical_field: str
    unit: Optional[str] = None
    confidence: float  # 0–1


class CsvSchema(BaseModel):
    """Detected schema for a CSV file."""
    mappings: list[ColumnMapping]
    unmapped_columns: list[str]
    warnings: list[str]


class WorkSummary(BaseModel):
    project_id: str
    tenement_id: str
    reporting_period: dict
    work_summary: dict[str, float]
    notable_results: list[str]
    narrative_points: list[str]
    data_quality_flags: list[str]


def detect_schema(columns: list[str], sample_rows: list[dict]) -> CsvSchema:
    """
    Use AI to map arbitrary CSV columns to canonical exploration fields.
    This is the key step that handles the diversity of real-world CSVs.
    """
    client = anthropic.Anthropic()

    prompt = f"""You are an expert in Australian mineral exploration data.

Given these CSV column names and sample data, map each column to a canonical exploration field.

Canonical fields include:
- hole_id, easting, northing, elevation, azimuth, dip, depth_from, depth_to, total_depth
- sample_id, sample_type, lithology, mineralisation
- au_ppm, ag_ppm, cu_pct, pb_pct, zn_pct, ni_ppm (and other assay values)
- date, work_type, contractor, metres_drilled, soil_line_id
- x, y, z (coordinates)

Columns: {json.dumps(columns)}

Sample rows (first 3):
{json.dumps(sample_rows[:3], default=str)}

Return JSON with this exact shape:
{{
  "mappings": [
    {{"source_column": "col_name", "canonical_field": "au_ppm", "unit": "ppm", "confidence": 0.95}},
    ...
  ],
  "unmapped_columns": ["col_that_doesnt_map"],
  "warnings": ["any concerns about the data"]
}}
"""

    message = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}],
    )

    raw = message.content[0].text
    # Strip markdown code blocks if present
    if "```" in raw:
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    data = json.loads(raw.strip())
    return CsvSchema(**data)


def compute_metrics(df: pd.DataFrame, schema: CsvSchema) -> dict[str, float]:
    """Compute canonical work summary metrics from mapped columns."""
    metrics: dict[str, float] = {}
    col_map = {m.source_column: m.canonical_field for m in schema.mappings}
    df_renamed = df.rename(columns=col_map)

    if "total_depth" in df_renamed.columns:
        metrics["total_metres_drilled"] = float(df_renamed["total_depth"].sum())
        metrics["hole_count"] = float(df_renamed["total_depth"].count())

    if "metres_drilled" in df_renamed.columns:
        metrics["total_metres_drilled"] = float(df_renamed["metres_drilled"].sum())

    if "au_ppm" in df_renamed.columns:
        metrics["max_au_ppm"] = float(df_renamed["au_ppm"].max())
        metrics["mean_au_ppm"] = float(df_renamed["au_ppm"].mean())
        metrics["sample_count"] = float(df_renamed["au_ppm"].count())

    return metrics


def parse_csv(job: dict) -> dict:
    """Parse a CSV file and return a structured work-summary JSON."""
    storage_path = job["storage_path"]
    project_id = job["project_id"]

    df = pd.read_csv(storage_path)
    columns = df.columns.tolist()
    sample_rows = df.head(3).to_dict(orient="records")

    schema = detect_schema(columns, sample_rows)
    metrics = compute_metrics(df, schema)

    flags = schema.warnings.copy()
    if schema.unmapped_columns:
        flags.append(f"Unmapped columns: {', '.join(schema.unmapped_columns)}")

    summary = WorkSummary(
        project_id=project_id,
        tenement_id=job.get("tenement_id", ""),
        reporting_period=job.get("reporting_period", {}),
        work_summary=metrics,
        notable_results=[],
        narrative_points=[],
        data_quality_flags=flags,
    )

    return {
        "status": "ok",
        "schema": schema.model_dump(),
        "work_summary": summary.model_dump(),
    }
