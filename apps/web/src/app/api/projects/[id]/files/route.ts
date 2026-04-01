import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { sql } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const files = await sql`
    SELECT * FROM uploaded_files WHERE project_id = ${id} ORDER BY created_at ASC
  `;

  return NextResponse.json(files);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Verify project exists
  const [project] = await sql`SELECT id FROM projects WHERE id = ${id}`;
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const fileType = formData.get("fileType") as string | null;

  if (!file || !fileType) {
    return NextResponse.json(
      { error: "file and fileType are required" },
      { status: 400 }
    );
  }

  const blob = await put(`projects/${id}/${fileType}/${file.name}`, file, {
    access: "public",
  });

  const [record] = await sql`
    INSERT INTO uploaded_files (project_id, file_type, original_name, storage_url, size_bytes)
    VALUES (${id}, ${fileType}, ${file.name}, ${blob.url}, ${file.size})
    RETURNING *
  `;

  return NextResponse.json(record, { status: 201 });
}
