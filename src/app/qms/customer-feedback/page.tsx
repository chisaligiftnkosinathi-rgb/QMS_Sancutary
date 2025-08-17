export default function CustomerFeedbackPage() {
  const rows = [
    { date: "2025-07-12", client: "Rand Water", type: "Compliment", summary: "Fast turnaround" },
    { date: "2025-08-01", client: "Eskom", type: "Complaint", summary: "Report format issue" },
  ];
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">⭐ Customer Feedback</h1>
      <div className="overflow-x-auto rounded-2xl border">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Summary</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t">
                <td className="px-4 py-3">{r.date}</td>
                <td className="px-4 py-3">{r.client}</td>
                <td className="px-4 py-3">{r.type}</td>
                <td className="px-4 py-3">{r.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
