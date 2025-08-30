"use client"; // Client-side rendering for interactivity

import { useState } from "react";

type Nonconformity = {
  id: string;
  date: string;
  area: string;
  severity: "Minor" | "Major" | "Critical";
  status: "Open" | "In Progress" | "Closed";
};

export default function NonconformitiesPage() {
  const [rows, setRows] = useState<Nonconformity[]>([
    { id: "NC-2025-03", date: "2025-07-05", area: "Sample Receipt", severity: "Minor", status: "Open" },
    { id: "NC-2025-04", date: "2025-08-02", area: "Instrument Drift", severity: "Major", status: "In Progress" },
  ]);

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">📝 Nonconformities & CAPA</h1>

      <div className="overflow-x-auto rounded-2xl border shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Area</th>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{r.id}</td>
                <td className="px-4 py-3">{r.date}</td>
                <td className="px-4 py-3">{r.area}</td>
                <td className="px-4 py-3">{r.severity}</td>
                <td className="px-4 py-3">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-gray-700">
        Root cause analysis, corrective actions, and verification will be tracked here. 
        “Commit your work to the Lord, and your plans will be established.” — Proverbs 16:3
      </p>
    </main>
  );
}
