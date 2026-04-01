import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "fs";
import path from "path";

export async function POST() {
  if (!process.env.POSTGRES_URL) {
    return NextResponse.json({ error: "POSTGRES_URL not set" }, { status: 500 });
  }

  const db = neon(process.env.POSTGRES_URL);

  const schema = readFileSync(
    path.join(process.cwd(), "src/lib/schema.sql"),
    "utf-8"
  );

  const statements = schema
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const statement of statements) {
    // Use tagged template literal with the statement as a static string
    await db.query(statement);
  }

  return NextResponse.json({ ok: true, ran: statements.length });
}
