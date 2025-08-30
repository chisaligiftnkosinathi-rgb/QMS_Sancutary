"use client"; // Ensure client-side rendering

import { useState } from "react";

type ProficiencyTest = {
  scheme: string;
  provider: string;
  round: string;
  result: string;
};

export default function ProficiencyTestingPage() {
  const [rows, setRows] = useState<ProficiencyTest[]>([
    { scheme: "WEPs Metals 2025", provider: "LGC", round: "Round 2", result: "Satisfactory (z = 0.3)" },
    { scheme: "COD 2025", provider: "ERA", round: "Round 1", result: "Questionable (z = 2.1)" },
  ]);

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">🧪 Proficiency Testing</h1>

      <div className="overflow-x-auto rounded-2xl border shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Scheme</th>
              <th className="px-4 py-3">Provider</th>
              <th className="px-4 py-3">Round</th>
              <th className="px-4 py-3">Result</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.scheme} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{r.scheme}</td>
                <td className="px-4 py-3">{r.provider}</td>
                <td className="px-4 py-3">{r.round}</td>
                <td className="px-4 py-3">{r.result}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-gray-700">
        PT outcomes are recorded and linked to CAPA where necessary.  
        “Commit your work to the Lord, and your plans will be established.” — Proverbs 16:3
      </p>
    </main>
  );
}
