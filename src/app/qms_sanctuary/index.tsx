"use client";

import Link from "next/link";

export default function QMSHomePage() {
  const modules = [
    { name: "Customer Feedback", path: "customer-feedback", emoji: "⭐" },
    { name: "Document Control", path: "document-control", emoji: "📂" },
    { name: "Equipment & Calibration", path: "equipment", emoji: "⚗️" },
    { name: "ISO 17025 Checklist", path: "iso-17025", emoji: "🧾" },
    { name: "ISO 9001 Checklist", path: "iso-9001", emoji: "📄" },
    { name: "Management Review", path: "management-review", emoji: "📑" },
    { name: "Nonconformities & CAPA", path: "nonconformities", emoji: "📝" },
    { name: "Personnel", path: "personnel", emoji: "👩‍🔬" },
    { name: "Proficiency Testing", path: "proficiency-testing", emoji: "🧪" },
    { name: "Quality Dashboard", path: "quality-dashboard", emoji: "📊" },
    { name: "Templates & Resources", path: "resources", emoji: "📚" },
    { name: "Sample Logging", path: "sample-logging", emoji: "🧾" },
    { name: "Stock & Reagents", path: "stock-control", emoji: "📦" },
    { name: "Training Log", path: "training-log", emoji: "✨" },
    { name: "CAPA Register", path: "capa", emoji: "🛠️" },
    { name: "Audit Tracker", path: "audit-tracker", emoji: "🔍" },
  ];

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-8">
      <h1 className="text-3xl font-bold text-center">🕊️ QMS Sanctuary</h1>
      <p className="text-center text-gray-600">
        All modules flow from the central altar. Let all things be done decently and in order. — 1 Corinthians 14:40
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {modules.map((m) => (
          <Link
            key={m.path}
            href={`/${m.path}`}
            className="flex items-center justify-between p-4 rounded-xl border shadow-sm hover:bg-gray-50 transition"
          >
            <span className="text-xl">{m.emoji}</span>
            <span className="font-medium">{m.name}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
