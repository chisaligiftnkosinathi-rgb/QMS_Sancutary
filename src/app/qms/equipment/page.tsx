export default function EquipmentPage() {
  const rows = [
    { id: "BAL-001", name: "Analytical Balance", status: "In Cal", due: "2026-01-15", cert: "BAL-001-2025.pdf" },
    { id: "PIP-101", name: "Pipette 100-1000 µL", status: "Due Soon", due: "2025-09-15", cert: "PIP-101-2024.pdf" },
  ];
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">⚗️ Equipment & Calibration</h1>
      <div className="overflow-x-auto rounded-2xl border">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Asset ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Next Due</th>
              <th className="px-4 py-3">Certificate</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-4 py-3">{r.id}</td>
                <td className="px-4 py-3">{r.name}</td>
                <td className="px-4 py-3">{r.status}</td>
                <td className="px-4 py-3">{r.due}</td>
                <td className="px-4 py-3 text-blue-600">{r.cert}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
