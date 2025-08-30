"use client"; // Ensure client-side rendering

import { useState, useEffect } from "react";

type DashboardKPI = {
  label: string;
  value: string | number;
};

export default function QualityDashboardPage() {
  const [kpis, setKpis] = useState<DashboardKPI[]>([
    { label: "On-time calibration", value: "96%" },
    { label: "Training up-to-date", value: "88%" },
    { label: "Open nonconformities", value: 3 },
    { label: "PT satisfactory rate (12 months)", value: "92%" },
  ]);

  // Example: could fetch dynamic KPI data in future
  useEffect(() => {
    // Spirit-guided placeholder for dynamic updates
  }, []);

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">📊 Quality Dashboard</h1>
      <p className="text-gray-700">
        Key Performance Indicators (KPIs), alerts, and performance trends — managed in excellence and integrity.
      </p>

      <ul className="list-disc pl-6 text-gray-800 space-y-1">
        {kpis.map((kpi) => (
          <li key={kpi.label}>
            <strong>{kpi.label}:</strong> {kpi.value}
          </li>
        ))}
      </ul>

      <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-700">
        “Whatever you do, work heartily, as for the Lord and not for men.” — Colossians 3:23
      </blockquote>
    </main>
  );
}
