type UploadedFile = {
  id: string;
  original_name: string;
  storage_url: string;
  file_type: string;
  size_bytes: number | null;
  created_at: string;
};

export default function FileList({ files }: { files: UploadedFile[] }) {
  if (files.length === 0) return null;

  return (
    <ul className="mt-3 space-y-2">
      {files.map((f) => (
        <li key={f.id} className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-md px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="text-sm text-gray-800 truncate">{f.original_name}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0 ml-3">
            {f.size_bytes && (
              <span className="text-xs text-gray-400">{(f.size_bytes / 1024).toFixed(0)} KB</span>
            )}
            <a
              href={f.storage_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:underline"
            >
              View
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
