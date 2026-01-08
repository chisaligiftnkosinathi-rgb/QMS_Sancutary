"use client";

import Link from "next/link";

export default function QMSHomePage() {
  const modules = [
    { name: "Customer Feedback", path: "customer-feedback", emoji: "⭐", description: "Capture feedback for continuous improvement" },
    { name: "Document Control", path: "document-control", emoji: "📂", description: "Manage and control all QMS documents" },
    { name: "Equipment & Calibration", path: "equipment", emoji: "⚗️", description: "Track equipment and ensure calibration compliance" },
    { name: "ISO 17025 Checklist", path: "iso-17025", emoji: "🧾", description: "Verify compliance with ISO 17025 clauses" },
    { name: "ISO 9001 Checklist", path: "iso-9001", emoji: "📄", description: "Verify compliance with ISO 9001 clauses" },
    { name: "Management Review", path: "management-review", emoji: "📑", description: "Summarize top-level QMS performance" },
    { name: "Nonconformities & CAPA", path: "nonconformities", emoji: "📝", description: "Track issues and corrective actions" },
    { name: "Personnel", path: "personnel", emoji: "👩‍🔬", description: "Manage staff and responsibilities" },
    { name: "Proficiency Testing", path: "proficiency-testing", emoji: "🧪", description: "Ensure testing competence and reliability" },
    { name: "Quality Dashboard", path: "quality-dashboard", emoji: "📊", description: "Visualize QMS metrics and KPIs" },
    { name: "Templates & Resources", path: "resources", emoji: "📚", description: "Access standardized templates and guides" },
    { name: "Sample Logging", path: "sample-logging", emoji: "🧾", description: "Track samples and results" },
    { name: "Stock & Reagents", path: "stock-control", emoji: "📦", description: "Monitor inventory for compliance" },
    { name: "Training & Competency", path: "training-competency", emoji: "✨", description: "Record, verify, and monitor staff training & competency" },
    { name: "CAPA Register", path: "capa", emoji: "🛠️", description: "Corrective and preventive actions register" },
    { name: "Audit Tracker", path: "audit-tracker", emoji: "🔍", description: "Monitor internal and external audits" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8">
      <header className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-blue-900">🕊️ QMS Sanctuary 🕊️</h1>
        <p className="text-gray-600 mt-2 italic">“Excellence and order in every vessel.”</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {modules.map((m) => (
          <Link
            key={m.path}
            href={`/qms_sanctuary/${m.path}`}
            className="flex flex-col justify-between p-4 rounded-xl border border-gray-200 shadow-sm bg-white hover:bg-gray-50 transition duration-200"
          >
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{m.emoji}</span>
              <div>
                <span className="font-semibold text-gray-800">{m.name}</span>
                <p className="text-gray-500 text-sm">{m.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
