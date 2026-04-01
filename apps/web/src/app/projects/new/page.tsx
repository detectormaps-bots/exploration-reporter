"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const JURISDICTIONS = [
  { value: "qld", label: "Queensland (QLD)" },
  { value: "wa", label: "Western Australia (WA)" },
  { value: "nsw", label: "New South Wales (NSW)" },
  { value: "sa", label: "South Australia (SA)" },
  { value: "nt", label: "Northern Territory (NT)" },
  { value: "vic", label: "Victoria (VIC)" },
];

const REPORT_TYPES = [
  { value: "annual", label: "Annual Report" },
  { value: "activity", label: "Activity Report" },
  { value: "relinquishment", label: "Relinquishment Report" },
];

export default function NewProjectPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    tenementId: "",
    jurisdiction: "qld",
    reportType: "annual",
    commodity: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to create project");
      }
      const project = await res.json();
      router.push(`/projects/${project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">New project</h1>
        <p className="text-sm text-gray-500 mt-1">Set up a new exploration report project</p>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-md">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-lg p-6 space-y-5">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Project name <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="e.g. Mount Garnet Gold 2025"
            value={form.name}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label htmlFor="tenementId" className="block text-sm font-medium text-gray-700 mb-1">
            Tenement ID <span className="text-red-500">*</span>
          </label>
          <input
            id="tenementId"
            name="tenementId"
            type="text"
            required
            placeholder="e.g. EPM12345"
            value={form.tenementId}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="jurisdiction" className="block text-sm font-medium text-gray-700 mb-1">
              Jurisdiction <span className="text-red-500">*</span>
            </label>
            <select
              id="jurisdiction"
              name="jurisdiction"
              value={form.jurisdiction}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              {JURISDICTIONS.map((j) => (
                <option key={j.value} value={j.value}>{j.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="reportType" className="block text-sm font-medium text-gray-700 mb-1">
              Report type <span className="text-red-500">*</span>
            </label>
            <select
              id="reportType"
              name="reportType"
              value={form.reportType}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              {REPORT_TYPES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="commodity" className="block text-sm font-medium text-gray-700 mb-1">
            Primary commodity
          </label>
          <input
            id="commodity"
            name="commodity"
            type="text"
            placeholder="e.g. Gold, Copper, Lithium"
            value={form.commodity}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.push("/projects")}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "Creating…" : "Create project"}
          </button>
        </div>
      </form>
    </div>
  );
}
