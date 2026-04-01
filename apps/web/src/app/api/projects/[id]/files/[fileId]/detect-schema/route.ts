import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import Anthropic from "@anthropic-ai/sdk";
import Papa from "papaparse";
import { CANONICAL_FIELDS } from "@/lib/canonical-fields";

type Params = { params: Promise<{ id: string; fileId: string }> };

export async function POST(_req: NextRequest, { params }: Params) {
  const { id, fileId } = await params;

  const [file] = await sql`
    SELECT * FROM uploaded_files WHERE id = ${fileId} AND project_id = ${id}
  `;
  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
  if (file.file_type !== "csv") {
    return NextResponse.json({ error: "Not a CSV file" }, { status: 400 });
  }

  // Fetch and parse the CSV (headers + first 20 rows only)
  const csvResponse = await fetch(file.storage_url);
  const csvText = await csvResponse.text();

  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    preview: 20,
  });

  const columns = parsed.meta.fields ?? [];
  const rows = parsed.data as Record<string, string>[];

  // Build sample values per column (first 3 non-empty values)
  const columnSamples: Record<string, string[]> = {};
  for (const col of columns) {
    columnSamples[col] = rows
      .map((r) => r[col])
      .filter((v) => v !== undefined && v !== "")
      .slice(0, 3);
  }

  // Ask Claude to suggest mappings
  const client = new Anthropic();
  const canonicalList = CANONICAL_FIELDS
    .filter((f) => f.value !== "ignore")
    .map((f) => `${f.value} (${f.label})`)
    .join(", ");

  const prompt = `You are an expert in Australian mineral exploration data.

Map each CSV column to the most appropriate canonical field from this list:
${canonicalList}

Or use "ignore" if the column has no exploration relevance.

CSV columns and sample values:
${columns.map((c) => `- "${c}": [${columnSamples[c].join(", ")}]`).join("\n")}

Return ONLY valid JSON — an array with one object per column:
[
  {"source_column": "ColName", "canonical_field": "au_ppm", "confidence": 0.95},
  ...
]

confidence is 0–1. Use 0.5 for uncertain mappings. Prefer specific canonical fields over "other".`;

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  let raw = (message.content[0] as { type: string; text: string }).text.trim();
  if (raw.includes("```")) {
    raw = raw.split("```")[1];
    if (raw.startsWith("json")) raw = raw.slice(4);
  }

  const mappings = JSON.parse(raw.trim()) as Array<{
    source_column: string;
    canonical_field: string;
    confidence: number;
  }>;

  return NextResponse.json({
    fileId,
    columns: columns.map((c) => ({
      name: c,
      samples: columnSamples[c],
    })),
    mappings,
    rowCount: rows.length,
  });
}
