"use client"; // Client-side rendering for interactivity

export default function SampleLoggingPage() {
  const samples = [
    {
      id: "S25-0001",
      client: "Rand Water",
      date: "2025-08-10",
      status: "Received",
      tests: "Metals, pH",
    },
    {
      id: "S25-0002",
      client: "Sasol",
      date: "2025-08-11",
      status: "In Progress",
      tests: "COD, TSS",
    },
  ];

  return (
    <section className="space-y-6 p-6">
      <h1 className="text-2xl font-semibold">🧾 Sample Logging</h1>

      <p className="text-gray-700">
        This module records samples as a scroll of remembrance. Future integration with LIMS is planned, but today it reflects obedience and order. All data flows from consecration.
      </p>

      <div className="overflow-x-auto rounded-2xl border border-gray-200">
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
            {samples.map((s) => (
              <tr key={s.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{s.id}</td>
                <td className="px-4 py-3">{s.client}</td>
                <td className="px-4 py-3">{s.date}</td>
                <td className="px-4 py-3">{s.tests}</td>
                <td className="px-4 py-3">{s.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <pre className="rounded-xl bg-gray-50 p-4 text-xs overflow-auto">
        POST /api/lims/samples &#123;&quot;sampleId&quot;:&quot;S25-0003&quot;,
        &quot;client&quot;:&quot;Eskom&quot;,
        &quot;tests&quot;:[&quot;Metals&quot;]&#125;
      </pre>

      <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-700">
        ✨ “Let everything be done decently and in order.” — 1 Corinthians 14:40
      </blockquote>
    </section>
  );
}
