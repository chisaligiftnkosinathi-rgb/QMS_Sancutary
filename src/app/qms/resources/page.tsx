export default function ResourcesPage() {
  return (
    <main className="max-w-5xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Templates & Registers</h1>
      <p className="opacity-80">Starter set for ISO/IEC 17025 and ISO 9001 maintenance.</p>

      <ul className="list-disc ml-6 space-y-2">
        <li>SOP Register (CSV)</li>
        <li>Equipment Register with Calibration Schedule (CSV)</li>
        <li>Training Matrix (CSV)</li>
        <li>Internal Audit Plan (CSV)</li>
        <li>CAPA Log (CSV)</li>
        <li>Risk & Opportunity Log (CSV)</li>
      </ul>

      <p className="text-sm opacity-70">
        We can generate downloadable CSVs next. For now, use the CAPA module and checklists to begin.
      </p>
    </main>
  );
}
