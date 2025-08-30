"use client"; // Client-side rendering for dynamic interaction

export default function StockControlPage() {
  const stockItems = [
    { item: "Nitric Acid 65%", batch: "NA-2025-07", qty: "2 L", min: "1 L", expiry: "2026-07-01", status: "OK" },
    { item: "Whatman Filters 0.45µm", batch: "WF-2409", qty: "150", min: "100", expiry: "—", status: "OK" },
  ];

  return (
    <section className="space-y-6 p-6">
      <h1 className="text-2xl font-semibold">📦 Stock & Reagents</h1>
      <p className="text-gray-700">
        Monitor stock levels, minimum thresholds, and expiry dates. “Provide for the work, and let all things be in order.” — Spirit-led guidance
      </p>

      <div className="overflow-x-auto rounded-2xl border border-gray-200">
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
            {stockItems.map((s) => (
              <tr key={s.item + s.batch} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{s.item}</td>
                <td className="px-4 py-3">{s.batch}</td>
                <td className="px-4 py-3">{s.qty}</td>
                <td className="px-4 py-3">{s.min}</td>
                <td className="px-4 py-3">{s.expiry}</td>
                <td className="px-4 py-3">{s.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
