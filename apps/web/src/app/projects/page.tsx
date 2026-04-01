import Link from "next/link";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

const JURISDICTION_LABELS: Record<string, string> = {
  qld: "QLD", wa: "WA", nsw: "NSW", sa: "SA", nt: "NT", vic: "VIC",
};

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-gray-100 text-gray-600",
  active: "bg-green-100 text-green-700",
  archived: "bg-yellow-100 text-yellow-700",
};

export default async function ProjectsPage() {
  const projects = await sql`
    SELECT p.*, COUNT(f.id)::int AS file_count
    FROM projects p
    LEFT JOIN uploaded_files f ON f.project_id = p.id
    GROUP BY p.id
    ORDER BY p.created_at DESC
  `;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your exploration report projects</p>
        </div>
        <Link
          href="/projects/new"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
        >
          New project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="border border-dashed border-gray-300 rounded-lg p-12 text-center bg-white">
          <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-gray-900 mb-1">No projects yet</h3>
          <p className="text-sm text-gray-500 mb-4">Create your first project to start generating exploration reports.</p>
          <Link
            href="/projects/new"
            className="inline-flex items-center px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
          >
            Create project
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg divide-y divide-gray-100">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/projects/${p.id}`}
              className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
            >
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-sm font-medium text-gray-900">{p.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[p.status] ?? STATUS_STYLES.draft}`}>
                    {p.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  {JURISDICTION_LABELS[p.jurisdiction] ?? p.jurisdiction} · {p.tenement_id}
                  {p.commodity ? ` · ${p.commodity}` : ""}
                  {" · "}
                  {p.report_type.replace("_", " ")} report
                </p>
              </div>
              <div className="text-right text-xs text-gray-400">
                <p>{p.file_count} {p.file_count === 1 ? "file" : "files"}</p>
                <p>{new Date(p.created_at).toLocaleDateString("en-AU")}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
