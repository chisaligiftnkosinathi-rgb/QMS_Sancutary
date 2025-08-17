export default function StockControlPage() {
  const rows = [
    { item: "Nitric Acid 65%", batch: "NA-2025-07", qty: "2 L", min: "1 L", expiry: "2026-07-01", status: "OK" },
    { item: "Whatman Filters 0.45µm", batch: "WF-2409", qty: "150", min: "100", expiry: "—", status: "OK" },
  ];
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">📦 Stock & Reagents</h1>
      <div className="overflow-x-auto rounded-2xl border">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Batch</th>
              <th className="px-4 py-3">Quantity</th>
              <th className="px-4 py-3">Min Level</th>
              <th className="px-4 py-3">Expiry</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.item + r.batch} className="border-t">
                <td className="px-4 py-3">{r.item}</td>
                <td className="px-4 py-3">{r.batch}</td>
                <td className="px-4 py-3">{r.qty}</td>
                <td className="px-4 py-3">{r.min}</td>
                <td className="px-4 py-3">{r.expiry}</td>
                <td className="px-4 py-3">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
