"use client";

import { useRef, useState } from "react";

type Props = {
  projectId: string;
  fileType: "prior_report" | "csv" | "logo";
  label: string;
  description: string;
  accept: string;
  onUploaded: (file: { id: string; original_name: string; storage_url: string }) => void;
};

export default function FileUploadZone({ projectId, fileType, label, description, accept, onUploaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("fileType", fileType);

      const res = await fetch(`/api/projects/${projectId}/files`, {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Upload failed");
      }

      const record = await res.json();
      onUploaded(record);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      className="border border-dashed border-gray-300 rounded-lg p-6 text-center bg-white hover:border-blue-400 transition-colors"
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleChange}
      />
      <p className="text-sm text-gray-500 mb-1">{description}</p>
      {error && <p className="text-xs text-red-600 mb-2">{error}</p>}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm text-gray-700 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {uploading ? "Uploading…" : `Upload ${label}`}
      </button>
      <p className="text-xs text-gray-400 mt-2">or drag and drop</p>
    </div>
  );
}
