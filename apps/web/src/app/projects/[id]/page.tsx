import Link from "next/link";
import { sql } from "@/lib/db";
import { notFound } from "next/navigation";
import ProjectFilesTab from "./ProjectFilesTab";

export const dynamic = "force-dynamic";

type UploadedFile = {
  id: string;
  original_name: string;
  storage_url: string;
  file_type: string;
  size_bytes: number | null;
  created_at: string;
};

const JURISDICTION_LABELS: Record<string, string> = {
  qld: "Queensland (QLD)", wa: "Western Australia (WA)", nsw: "New South Wales (NSW)",
  sa: "South Australia (SA)", nt: "Northern Territory (NT)", vic: "Victoria (VIC)",
};

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [project] = await sql`SELECT * FROM projects WHERE id = ${id}`;
  if (!project) notFound();

  const files = (await sql`
    SELECT * FROM uploaded_files WHERE project_id = ${id} ORDER BY created_at ASC
  `) as UploadedFile[];

  const priorReports = files.filter((f) => f.file_type === "prior_report");
  const csvFiles = files.filter((f) => f.file_type === "csv");
  const logoFiles = files.filter((f) => f.file_type === "logo");

  const hasMinFiles = priorReports.length > 0 || csvFiles.length > 0;

  return (
    <div>
      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 mb-4">
        <Link href="/projects" className="hover:text-gray-700">Projects</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-900">{project.name}</span>
      </div>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{project.name}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {JURISDICTION_LABELS[project.jurisdiction] ?? project.jurisdiction}
            {" · "}
            {project.tenement_id}
            {project.commodity ? ` · ${project.commodity}` : ""}
            {" · "}
            {project.report_type.replace("_", " ")} report
          </p>
        </div>
        <button
          disabled={!hasMinFiles}
          title={hasMinFiles ? "Generate report" : "Upload at least one file first"}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Generate report
        </button>
      </div>

      {/* Tabs — files tab is active for now */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-6">
          {["Files", "Report", "Review"].map((tab) => (
            <span
              key={tab}
              className={`pb-3 text-sm font-medium border-b-2 ${
                tab === "Files"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-400 cursor-not-allowed"
              }`}
            >
              {tab}
            </span>
          ))}
        </nav>
      </div>

      <ProjectFilesTab
        projectId={id}
        initialPriorReports={priorReports}
        initialCsvFiles={csvFiles}
        initialLogoFiles={logoFiles}
      />
    </div>
  );
}
