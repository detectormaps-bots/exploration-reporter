import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  const rows = await sql`
    SELECT
      p.*,
      COUNT(f.id)::int AS file_count
    FROM projects p
    LEFT JOIN uploaded_files f ON f.project_id = p.id
    GROUP BY p.id
    ORDER BY p.created_at DESC
  `;
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, tenementId, jurisdiction, reportType, commodity } = body;

  if (!name || !tenementId || !jurisdiction || !reportType) {
    return NextResponse.json(
      { error: "name, tenementId, jurisdiction, and reportType are required" },
      { status: 400 }
    );
  }

  const [project] = await sql`
    INSERT INTO projects (name, tenement_id, jurisdiction, report_type, commodity)
    VALUES (${name}, ${tenementId}, ${jurisdiction}, ${reportType}, ${commodity ?? null})
    RETURNING *
  `;

  return NextResponse.json(project, { status: 201 });
}
