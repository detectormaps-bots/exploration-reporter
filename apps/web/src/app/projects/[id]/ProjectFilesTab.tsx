"use client";

import { useState } from "react";
import FileUploadZone from "@/components/FileUploadZone";
import FileList from "@/components/FileList";

type UploadedFile = {
  id: string;
  original_name: string;
  storage_url: string;
  file_type: string;
  size_bytes: number | null;
  created_at: string;
};

type Props = {
  projectId: string;
  initialPriorReports: UploadedFile[];
  initialCsvFiles: UploadedFile[];
  initialLogoFiles: UploadedFile[];
};

export default function ProjectFilesTab({
  projectId,
  initialPriorReports,
  initialCsvFiles,
  initialLogoFiles,
}: Props) {
  const [priorReports, setPriorReports] = useState(initialPriorReports);
  const [csvFiles, setCsvFiles] = useState(initialCsvFiles);
  const [logoFiles, setLogoFiles] = useState(initialLogoFiles);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-sm font-medium text-gray-700 mb-1">Prior reports</h2>
        <p className="text-xs text-gray-400 mb-3">
          Upload previous exploration reports for this tenement. These will be used as style and content references.
        </p>
        <FileUploadZone
          projectId={projectId}
          fileType="prior_report"
          label="reports"
          description="PDF or DOCX exploration reports"
          accept=".pdf,.docx"
          onUploaded={(f) => setPriorReports((prev) => [...prev, f as UploadedFile])}
        />
        <FileList files={priorReports} />
      </div>

      <div>
        <h2 className="text-sm font-medium text-gray-700 mb-1">Exploration data (CSV)</h2>
        <p className="text-xs text-gray-400 mb-3">
          Upload current-year exploration data. Column names don&apos;t need to match any standard — we&apos;ll map them automatically.
        </p>
        <FileUploadZone
          projectId={projectId}
          fileType="csv"
          label="CSV"
          description="Drilling, sampling, or geochemistry data"
          accept=".csv"
          onUploaded={(f) => setCsvFiles((prev) => [...prev, f as UploadedFile])}
        />
        <FileList files={csvFiles} />
      </div>

      <div>
        <h2 className="text-sm font-medium text-gray-700 mb-1">Company logo</h2>
        <p className="text-xs text-gray-400 mb-3">
          Used in the report header and footer.
        </p>
        <FileUploadZone
          projectId={projectId}
          fileType="logo"
          label="logo"
          description="PNG or SVG, ideally on a white or transparent background"
          accept=".png,.svg,.jpg,.jpeg"
          onUploaded={(f) => setLogoFiles((prev) => [...prev, f as UploadedFile])}
        />
        <FileList files={logoFiles} />
      </div>
    </div>
  );
}
