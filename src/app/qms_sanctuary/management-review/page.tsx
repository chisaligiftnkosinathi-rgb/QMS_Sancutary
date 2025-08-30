"use client"; // Client-side rendering ensures responsive interactivity

export default function ManagementReviewPage() {
  const agendaItems = [
    "Results of internal and external audits",
    "Customer feedback and complaints",
    "Proficiency Testing (PT) participation and performance",
    "Status of preventive and corrective actions",
    "Resource needs and improvement opportunities",
  ];

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">📑 Management Review</h1>
      <p className="text-gray-700">
        Agenda and records per ISO 17025 Clause 8.9. <br />
        “Let all things be done decently and in order.” — 1 Corinthians 14:40
      </p>

      <ul className="list-disc pl-6 space-y-1">
        {agendaItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-700">
        “Commit your work to the Lord, and your plans will be established.” — Proverbs 16:3
      </blockquote>
    </main>
  );
}
