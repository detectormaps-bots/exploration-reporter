import Link from "next/link";

const TABS = [
  { key: "files", label: "Files" },
  { key: "report", label: "Report" },
  { key: "review", label: "Review" },
];

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div>
      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 mb-4">
        <Link href="/projects" className="hover:text-gray-700">Projects</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-900">Project {id}</span>
      </div>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Project {id}</h1>
          <p className="text-sm text-gray-500 mt-1">QLD — EPM12345 — Annual Report</p>
        </div>
        <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled>
          Generate report
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-6">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                tab.key === "files"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Files tab content */}
      <div className="space-y-4">
        <div>
          <h2 className="text-sm font-medium text-gray-700 mb-3">Prior reports</h2>
          <div className="border border-dashed border-gray-300 rounded-lg p-6 text-center bg-white">
            <p className="text-sm text-gray-500 mb-3">Upload previous exploration reports for this tenement (PDF or DOCX)</p>
            <button className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm text-gray-700 rounded-md hover:bg-gray-50 transition-colors">
              Upload reports
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-gray-700 mb-3">Exploration data (CSV)</h2>
          <div className="border border-dashed border-gray-300 rounded-lg p-6 text-center bg-white">
            <p className="text-sm text-gray-500 mb-3">Upload current-year exploration data. We&apos;ll help you map the columns.</p>
            <button className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm text-gray-700 rounded-md hover:bg-gray-50 transition-colors">
              Upload CSV
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-gray-700 mb-3">Company logo</h2>
          <div className="border border-dashed border-gray-300 rounded-lg p-6 text-center bg-white">
            <p className="text-sm text-gray-500 mb-3">Upload your company logo for report headers (PNG or SVG)</p>
            <button className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm text-gray-700 rounded-md hover:bg-gray-50 transition-colors">
              Upload logo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
