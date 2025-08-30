"use client"; // Client-side rendering, ready for dynamic CSV export

export default function ResourcesPage() {
  const resources = [
    "SOP Register (CSV)",
    "Equipment Register with Calibration Schedule (CSV)",
    "Training Matrix (CSV)",
    "Internal Audit Plan (CSV)",
    "CAPA Log (CSV)",
    "Risk & Opportunity Log (CSV)",
  ];

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">📚 Templates & Registers</h1>
      <p className="opacity-80">
        Starter set for ISO/IEC 17025 and ISO 9001 maintenance, prepared in excellence and integrity.
      </p>

      <ul className="list-disc ml-6 space-y-2">
        {resources.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>

      <p className="text-sm opacity-70">
        These resources can be generated as downloadable CSVs in future updates. For now, use the CAPA module and checklists to begin faithful management.
      </p>

      <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-700">
        “Commit your work to the Lord, and your plans will be established.” — Proverbs 16:3
      </blockquote>
    </main>
  );
}
