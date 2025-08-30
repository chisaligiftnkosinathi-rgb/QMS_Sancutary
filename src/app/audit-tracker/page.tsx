"use client";

import Link from "next/link";

type Audit = {
  id: string;
  name: string;
  type: "Internal" | "External" | "Surveillance";
  date: string; // ISO date
  findings: string; // short summary
  status: "Open" | "In Progress" | "Closed";
};

const sampleAudits: Audit[] = [
  {
    id: "AT-2025-Q1",
    name: "Internal Audit Q1",
    type: "Internal",
    date: "2025-03-15",
    findings: "2 minor nonconformities, 1 observation",
    status: "Closed",
  },
  {
    id: "EXT-ISO-17025",
    name: "ISO 17025 Accreditation Visit",
    type: "External",
    date: "2025-06-01",
    findings: "1 major, 3 minor nonconformities",
    status: "Open",
  },
  {
    id: "SUR-2025-09",
    name: "Surveillance Audit",
    type: "Surveillance",
    date: "2025-09-10",
    findings: "No findings; opportunities for improvement noted",
    status: "In Progress",
  },
];

function StatusPill({ status }: { status: Audit["status"] }) {
  const base =
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium";
  const styles =
    status === "Open"
      ? "bg-red-100 text-red-800"
      : status === "In Progress"
      ? "bg-amber-100 text-amber-800"
      : "bg-emerald-100 text-emerald-800";
  return <span className={`${base} ${styles}`}>{status}</span>;
}

function TypeBadge({ type }: { type: Audit["type"] }) {
  const base =
    "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset";
  const styles =
    type === "Internal"
      ? "bg-sky-50 text-sky-700 ring-sky-200"
      : type === "External"
      ? "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200"
      : "bg-indigo-50 text-indigo-700 ring-indigo-200";
  return <span className={`${base} ${styles}`}>{type}</span>;
}

export default function AuditTrackerPage() {
  return (
    <div className="space-y-8 max-w-6xl mx-auto p-6">
      {/* Header */}
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">🔍 Audit Tracker</h1>
        <p className="text-gray-600">
          Record internal/external audits, findings, and status for ISO 17025
          (Clause 8.8) and Management Review (8.9).
        </p>
      </header>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium shadow-sm hover:bg-gray-50 transition"
          onClick={() => alert("Coming soon: Add Audit modal (offline-first).")}
        >
          + New Audit
        </button>
        <button
          className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium shadow-sm hover:bg-gray-50 transition"
          onClick={() => alert("Coming soon: Export CSV/PDF.")}
        >
          ⭳ Export
        </button>
        <Link
          href="/document-control"
          className="text-sm underline underline-offset-4 text-blue-700 hover:text-blue-900"
        >
          ← Back to Document Control
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr className="text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
              <th className="px-4 py-3">Audit Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Findings</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {sampleAudits.map((a) => (
              <tr key={a.id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3 font-medium">{a.name}</td>
                <td className="px-4 py-3">
                  <TypeBadge type={a.type} />
                </td>
                <td className="px-4 py-3">{new Date(a.date).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-gray-700">{a.findings}</td>
                <td className="px-4 py-3">
                  <StatusPill status={a.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      className="rounded-lg border border-gray-200 px-3 py-1 hover:bg-gray-50 transition"
                      onClick={() => alert(`Viewing ${a.name}`)}
                    >
                      View
                    </button>
                    <button
                      className="rounded-lg border border-gray-200 px-3 py-1 hover:bg-gray-50 transition"
                      onClick={() => alert(`Update ${a.name}`)}
                    >
                      Update
                    </button>
                    <button
                      className="rounded-lg border border-gray-200 px-3 py-1 hover:bg-gray-50 transition"
                      onClick={() => alert(`Close ${a.name}`)}
                    >
                      Close
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Scripture */}
      <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-700">
        “Search me, O God, and know my heart; test me and know my anxious
        thoughts.” — Psalm 139:23
      </blockquote>
    </div>
  );
}
