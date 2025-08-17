export default function ProficiencyTestingPage() {
  const rows = [
    { scheme: "WEPs Metals 2025", provider: "LGC", round: "Round 2", result: "Satisfactory (z = 0.3)" },
    { scheme: "COD 2025", provider: "ERA", round: "Round 1", result: "Questionable (z = 2.1)" },
  ];
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">🧪 Proficiency Testing</h1>
      <div className="overflow-x-auto rounded-2xl border">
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
              <tr key={r.scheme} className="border-t">
                <td className="px-4 py-3">{r.scheme}</td>
                <td className="px-4 py-3">{r.provider}</td>
                <td className="px-4 py-3">{r.round}</td>
                <td className="px-4 py-3">{r.result}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-gray-700">Link PT outcomes to CAPA where needed.</p>
    </section>
  );
}
