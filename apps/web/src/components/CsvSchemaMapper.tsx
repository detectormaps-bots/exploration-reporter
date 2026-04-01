"use client";

import { useEffect, useState } from "react";
import { CANONICAL_FIELDS } from "@/lib/canonical-fields";

type ColumnInfo = {
  name: string;
  samples: string[];
};

type Mapping = {
  source_column: string;
  canonical_field: string;
  confidence: number;
};

type WorkSummary = {
  total_rows: number;
  metrics: Record<string, number>;
  data_quality_flags: string[];
};

type Props = {
  projectId: string;
  fileId: string;
  fileName: string;
  onConfirmed: (summary: WorkSummary) => void;
  onDismiss: () => void;
};

const CONFIDENCE_STYLE = (c: number) =>
  c >= 0.8 ? "text-green-600" : c >= 0.6 ? "text-yellow-600" : "text-red-500";

const CONFIDENCE_LABEL = (c: number) =>
  c >= 0.8 ? "High" : c >= 0.6 ? "Medium" : "Low";

// Group canonical fields by category for the dropdown
const FIELD_GROUPS = CANONICAL_FIELDS.reduce<Record<string, typeof CANONICAL_FIELDS>>(
  (acc, f) => {
    (acc[f.category] ??= []).push(f);
    return acc;
  },
  {}
);

export default function CsvSchemaMapper({ projectId, fileId, fileName, onConfirmed, onDismiss }: Props) {
  const [status, setStatus] = useState<"detecting" | "ready" | "confirming" | "done" | "error">("detecting");
  const [columns, setColumns] = useState<ColumnInfo[]>([]);
  const [mappings, setMappings] = useState<Mapping[]>([]);
  const [rowCount, setRowCount] = useState(0);
  const [workSummary, setWorkSummary] = useState<WorkSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function detect() {
      try {
        const res = await fetch(`/api/projects/${projectId}/files/${fileId}/detect-schema`, {
          method: "POST",
        });
        if (!res.ok) throw new Error("Schema detection failed");
        const data = await res.json();
        setColumns(data.columns);
        setMappings(data.mappings);
        setRowCount(data.rowCount);
        setStatus("ready");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Detection failed");
        setStatus("error");
      }
    }
    detect();
  }, [projectId, fileId]);

  function updateMapping(sourceColumn: string, canonicalField: string) {
    setMappings((prev) =>
      prev.map((m) =>
        m.source_column === sourceColumn ? { ...m, canonical_field: canonicalField, confidence: 1 } : m
      )
    );
  }

  async function handleConfirm() {
    setStatus("confirming");
    setError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/files/${fileId}/confirm-schema`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mappings }),
      });
      if (!res.ok) throw new Error("Failed to confirm schema");
      const data = await res.json();
      setWorkSummary(data.workSummary);
      setStatus("done");
      onConfirmed(data.workSummary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Confirmation failed");
      setStatus("ready");
    }
  }

  if (status === "detecting") {
    return (
      <div className="mt-4 border border-blue-200 bg-blue-50 rounded-lg p-5">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <div>
            <p className="text-sm font-medium text-blue-800">Analysing {fileName}…</p>
            <p className="text-xs text-blue-600 mt-0.5">Detecting column types with AI</p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mt-4 border border-red-200 bg-red-50 rounded-lg p-4 flex items-center justify-between">
        <p className="text-sm text-red-700">{error}</p>
        <button onClick={onDismiss} className="text-xs text-red-500 hover:underline ml-4">Dismiss</button>
      </div>
    );
  }

  if (status === "done" && workSummary) {
    return (
      <div className="mt-4 border border-green-200 bg-green-50 rounded-lg p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-green-800">Mapping confirmed — {fileName}</p>
            <p className="text-xs text-green-600 mt-0.5">{workSummary.total_rows.toLocaleString()} rows processed</p>
          </div>
          <button onClick={onDismiss} className="text-xs text-green-600 hover:underline">Dismiss</button>
        </div>

        {/* Key metrics */}
        {Object.keys(workSummary.metrics).length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {Object.entries(workSummary.metrics)
              .filter(([k]) => !k.endsWith("_count") || k === "hole_count" || k === "sample_count")
              .map(([key, value]) => (
                <div key={key} className="bg-white rounded-md border border-green-200 px-3 py-2">
                  <p className="text-xs text-gray-500">{formatMetricLabel(key)}</p>
                  <p className="text-sm font-semibold text-gray-900">{formatMetricValue(key, value)}</p>
                </div>
              ))}
          </div>
        )}

        {/* Flags */}
        {workSummary.data_quality_flags.length > 0 && (
          <div className="mt-3 space-y-1">
            {workSummary.data_quality_flags.map((flag, i) => (
              <p key={i} className="text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 rounded px-2 py-1">
                ⚠ {flag}
              </p>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Ready state — show the mapping table
  const activeCount = mappings.filter((m) => m.canonical_field !== "ignore").length;

  return (
    <div className="mt-4 border border-gray-200 rounded-lg bg-white overflow-hidden">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-800">Map columns — {fileName}</p>
          <p className="text-xs text-gray-500 mt-0.5">
            {rowCount} rows · {columns.length} columns · {activeCount} mapped
          </p>
        </div>
        <button onClick={onDismiss} className="text-xs text-gray-400 hover:text-gray-600">Cancel</button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 w-1/4">CSV Column</th>
              <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 w-1/4">Sample Values</th>
              <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 w-2/5">Maps To</th>
              <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 w-16">AI Confidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {columns.map((col) => {
              const mapping = mappings.find((m) => m.source_column === col.name);
              if (!mapping) return null;
              return (
                <tr key={col.name} className={mapping.canonical_field === "ignore" ? "opacity-40" : ""}>
                  <td className="px-4 py-2.5 font-mono text-xs text-gray-800">{col.name}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-500">
                    {col.samples.slice(0, 2).join(", ")}
                    {col.samples.length > 2 && <span className="text-gray-400">…</span>}
                  </td>
                  <td className="px-4 py-2.5">
                    <select
                      value={mapping.canonical_field}
                      onChange={(e) => updateMapping(col.name, e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400"
                    >
                      {Object.entries(FIELD_GROUPS).map(([group, fields]) => (
                        <optgroup key={group} label={group}>
                          {fields.map((f) => (
                            <option key={f.value} value={f.value}>{f.label}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`text-xs font-medium ${CONFIDENCE_STYLE(mapping.confidence)}`}>
                      {CONFIDENCE_LABEL(mapping.confidence)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
        <p className="text-xs text-gray-500">
          Review mappings above. Change any that look wrong before confirming.
        </p>
        <button
          onClick={handleConfirm}
          disabled={status === "confirming"}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {status === "confirming" ? "Computing…" : "Confirm & compute metrics"}
        </button>
      </div>
      {error && <p className="px-4 py-2 text-xs text-red-600 bg-red-50">{error}</p>}
    </div>
  );
}

function formatMetricLabel(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace("Au Ppm", "Gold max (g/t)")
    .replace("Cu Pct", "Copper max (%)")
    .replace("Ni Ppm", "Nickel max (ppm)");
}

function formatMetricValue(key: string, value: number): string {
  if (key.includes("metres") || key.includes("depth")) return `${value.toLocaleString()} m`;
  if (key.includes("count")) return value.toLocaleString();
  if (key.includes("ppm") || key.includes("pct")) return value.toFixed(2);
  return value.toLocaleString();
}
