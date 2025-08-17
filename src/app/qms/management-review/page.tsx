export default function ManagementReviewPage() {
  const items = [
    "Results of internal and external audits",
    "Customer feedback and complaints",
    "PT participation and performance",
    "Status of preventive and corrective actions",
    "Resource needs and improvement opportunities",
  ];
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">📑 Management Review</h1>
      <p className="text-gray-700">Agenda and records per ISO 17025:8.9 (placeholder).</p>
      <ul className="list-disc pl-6">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </section>
  );
}
