export default function TrainingLogPage() {
  const rows = [
    { staff: "A. Ndlovu", course: "ISO 17025 Awareness", date: "2025-07-01", status: "Completed", next: "2026-07-01" },
    { staff: "T. Mokoena", course: "Pipette Calibration", date: "2025-06-15", status: "Completed", next: "2026-06-15" },
  ];
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">📚 Training Log</h1>
      <div className="overflow-x-auto rounded-2xl border">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Staff</th>
              <th className="px-4 py-3">Course</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Next Due</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.staff + r.course} className="border-t">
                <td className="px-4 py-3">{r.staff}</td>
                <td className="px-4 py-3">{r.course}</td>
                <td className="px-4 py-3">{r.date}</td>
                <td className="px-4 py-3">{r.status}</td>
                <td className="px-4 py-3">{r.next}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
