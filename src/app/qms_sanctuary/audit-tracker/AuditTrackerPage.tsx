"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import HaloIndicator from "@/components/HaloIndicator";

type Audit = {
  id: string;
  name: string;
  type: "Internal" | "External" | "Surveillance";
  date: string;
  findings: string;
  status: "Open" | "In Progress" | "Closed";
};

export default function AuditTrackerPage() {
  const storageKey = "qms:audits";
  const [audits, setAudits] = useState<Audit[]>([]);

  // Load audits from localStorage
  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    if (raw) setAudits(JSON.parse(raw));
  }, []);

  // Save audits to localStorage
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(audits));
  }, [audits]);

  const addAudit = () => {
    const newAudit: Audit = {
      id: crypto.randomUUID(),
      name: "",
      type: "Internal",
      date: new Date().toISOString().slice(0, 10),
      findings: "",
      status: "Open",
    };
    setAudits([newAudit, ...audits]);
  };

  const updateAudit = (id: string, patch: Partial<Audit>) => {
    setAudits(audits.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  };

  const removeAudit = (id: string) => {
    setAudits(audits.filter((a) => a.id !== id));
  };

  function StatusPill({ status }: { status: Audit["status"] }) {
    const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium";
    const styles =
      status === "Open"
        ? "bg-red-100 text-red-800"
        : status === "In Progress"
        ? "bg-amber-100 text-amber-800"
        : "bg-emerald-100 text-emerald-800";
    return <span className={`${base} ${styles}`}>{status}</span>;
  }

  function TypeBadge({ type }: { type: Audit["type"] }) {
    const base = "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset";
    const styles =
      type === "Internal"
        ? "bg-sky-50 text-sky-700 ring-sky-200"
        : type === "External"
        ? "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200"
        : "bg-indigo-50 text-indigo-700 ring-indigo-200";
    return <span className={`${base} ${styles}`}>{type}</span>;
  }

  return (
    <div className="space-y-8 p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold">🔍 QMS Audit Tracker</h1>
      <HaloIndicator day={7} />
      <p className="text-gray-600">
        Track internal, external, and surveillance audits. Each record is consecrated to maintain alignment with ISO 17025 and ISO 9001. 
        “Search me, O God, and know my heart; test me and know my anxious thoughts.” — Psalm 139:23
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium shadow-sm hover:bg-gray-50"
          onClick={addAudit}
        >
          + New Audit
        </button>
        <Link
          href="/document-control"
          className="text-sm underline underline-offset-4 text-blue-700 hover:text-blue-900"
        >
          ← Back to Document Control
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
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
          <tbody className="divide-y divide-gray-100 bg-white text-sm">
            {audits.map((a) => (
              <tr key={a.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={a.name}
                    placeholder="Audit Name"
                    onChange={(e) => updateAudit(a.id, { name: e.target.value })}
                  />
                </td>
                <td className="px-4 py-3">
                  <select
                    className="w-full border rounded px-2 py-1"
                    value={a.type}
                    onChange={(e) => updateAudit(a.id, { type: e.target.value as Audit["type"] })}
                  >
                    <option>Internal</option>
                    <option>External</option>
                    <option>Surveillance</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <input
                    type="date"
                    className="w-full border rounded px-2 py-1"
                    value={a.date}
                    onChange={(e) => updateAudit(a.id, { date: e.target.value })}
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={a.findings}
                    placeholder="Findings"
                    onChange={(e) => updateAudit(a.id, { findings: e.target.value })}
                  />
                </td>
                <td className="px-4 py-3"><StatusPill status={a.status} /></td>
                <td className="px-4 py-3 space-x-2">
                  <button
                    className="text-green-600 hover:underline"
                    onClick={() => updateAudit(a.id, { status: "In Progress" })}
                  >
                    In Progress
                  </button>
                  <button
                    className="text-emerald-600 hover:underline"
                    onClick={() => updateAudit(a.id, { status: "Closed" })}
                  >
                    Close
                  </button>
                  <button
                    className="text-red-600 hover:underline"
                    onClick={() => removeAudit(a.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
