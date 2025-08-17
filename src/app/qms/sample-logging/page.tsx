export default function SampleLoggingPage() {
  const rows = [
    { id: "S25-0001", client: "Rand Water", date: "2025-08-10", status: "Received", tests: "Metals, pH" },
    { id: "S25-0002", client: "Sasol",      date: "2025-08-11", status: "In Progress", tests: "COD, TSS" },
  ];
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">🧾 Sample Logging</h1>
      <p className="text-gray-700">
        Local logging with optional LIMS integration via API (placeholder below).
      </p>
      <div className="overflow-x-auto rounded-2xl border">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Sample ID</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Tests</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-4 py-3">{r.id}</td>
                <td className="px-4 py-3">{r.client}</td>
                <td className="px-4 py-3">{r.date}</td>
                <td className="px-4 py-3">{r.tests}</td>
                <td className="px-4 py-3">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <pre className="rounded-xl bg-gray-50 p-4 text-xs overflow-auto">
POST /api/lims/samples {"{"}"sampleId":"S25-0003","client":"Eskom","tests":["Metals"]{"}"}
      </pre>
    </section>
  );
}
