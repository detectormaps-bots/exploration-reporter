import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import Papa from "papaparse";
import { CANONICAL_FIELD_MAP } from "@/lib/canonical-fields";

type Mapping = {
  source_column: string;
  canonical_field: string;
  confidence: number;
};

type Params = { params: Promise<{ id: string; fileId: string }> };

export async function POST(req: NextRequest, { params }: Params) {
  const { id, fileId } = await params;

  const [file] = await sql`
    SELECT * FROM uploaded_files WHERE id = ${fileId} AND project_id = ${id}
  `;
  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const { mappings }: { mappings: Mapping[] } = await req.json();

  // Fetch and parse full CSV
  const csvResponse = await fetch(file.storage_url);
  const csvText = await csvResponse.text();
  const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true });
  const rows = parsed.data as Record<string, string>[];

  // Build reverse map: source_column → canonical_field
  const colToCanonical = Object.fromEntries(
    mappings
      .filter((m) => m.canonical_field !== "ignore")
      .map((m) => [m.source_column, m.canonical_field])
  );

  // Compute work-summary metrics
  const metrics: Record<string, number> = {};
  const flags: string[] = [];

  // Helper to get numeric values for a canonical field
  function getNumericValues(canonicalField: string): number[] {
    const sourceCol = mappings.find((m) => m.canonical_field === canonicalField)?.source_column;
    if (!sourceCol) return [];
    return rows
      .map((r) => parseFloat(r[sourceCol]))
      .filter((v) => !isNaN(v));
  }

  // Drilling metres
  const totalDepthVals = getNumericValues("total_depth");
  const metresDrilledVals = getNumericValues("metres_drilled");
  const depthToVals = getNumericValues("depth_to");
  const depthFromVals = getNumericValues("depth_from");

  if (totalDepthVals.length > 0) {
    metrics.total_metres_drilled = sum(totalDepthVals);
    metrics.hole_count = totalDepthVals.length;
  } else if (metresDrilledVals.length > 0) {
    metrics.total_metres_drilled = sum(metresDrilledVals);
    metrics.hole_count = metresDrilledVals.length;
  } else if (depthToVals.length > 0 && depthFromVals.length > 0) {
    const intervals = depthToVals.map((to, i) => to - (depthFromVals[i] ?? 0));
    metrics.total_metres_drilled = sum(intervals);
    metrics.sample_interval_count = intervals.length;
  }

  // Distinct hole count from hole_id
  const holeIdCol = mappings.find((m) => m.canonical_field === "hole_id")?.source_column;
  if (holeIdCol) {
    const distinctHoles = new Set(rows.map((r) => r[holeIdCol]).filter(Boolean));
    metrics.hole_count = distinctHoles.size;
  }

  // Sample count
  const sampleIdCol = mappings.find((m) => m.canonical_field === "sample_id")?.source_column;
  if (sampleIdCol) {
    metrics.sample_count = rows.filter((r) => r[sampleIdCol]).length;
  }

  // Assay stats for key metals
  const assayFields = ["au_ppm", "ag_ppm", "cu_pct", "pb_pct", "zn_pct", "ni_ppm", "co_ppm"];
  for (const field of assayFields) {
    const vals = getNumericValues(field);
    if (vals.length > 0) {
      const fieldInfo = CANONICAL_FIELD_MAP[field];
      metrics[`${field}_count`] = vals.length;
      metrics[`${field}_max`] = Math.max(...vals);
      metrics[`${field}_mean`] = parseFloat((sum(vals) / vals.length).toFixed(4));
      // Flag significant values
      if (field === "au_ppm" && Math.max(...vals) > 0.1) {
        flags.push(`Gold anomaly detected: max ${Math.max(...vals)} ${fieldInfo?.unit ?? "g/t"}`);
      }
    }
  }

  metrics.total_rows = rows.length;

  // Data quality flags
  if (parsed.errors.length > 0) {
    flags.push(`CSV parse warnings: ${parsed.errors.length} row(s) had issues`);
  }
  const ignoredCols = mappings.filter((m) => m.canonical_field === "ignore").map((m) => m.source_column);
  if (ignoredCols.length > 0) {
    flags.push(`Ignored columns: ${ignoredCols.join(", ")}`);
  }
  const lowConfidence = mappings.filter((m) => m.confidence < 0.6 && m.canonical_field !== "ignore");
  if (lowConfidence.length > 0) {
    flags.push(`Low-confidence mappings (verify): ${lowConfidence.map((m) => m.source_column).join(", ")}`);
  }

  const workSummary = {
    file_id: fileId,
    total_rows: rows.length,
    metrics,
    data_quality_flags: flags,
    column_mapping: colToCanonical,
  };

  // Save to DB
  await sql`
    UPDATE uploaded_files
    SET
      schema_json       = ${JSON.stringify(mappings)}::jsonb,
      work_summary_json = ${JSON.stringify(workSummary)}::jsonb,
      parsed_status     = 'parsed'
    WHERE id = ${fileId}
  `;

  return NextResponse.json({ ok: true, workSummary });
}

function sum(vals: number[]): number {
  return parseFloat(vals.reduce((a, b) => a + b, 0).toFixed(2));
}
