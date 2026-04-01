import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [project] = await sql`SELECT * FROM projects WHERE id = ${id}`;
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const files = await sql`
    SELECT * FROM uploaded_files WHERE project_id = ${id} ORDER BY created_at ASC
  `;

  return NextResponse.json({ ...project, files });
}
