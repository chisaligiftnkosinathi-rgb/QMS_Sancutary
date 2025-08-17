export const metadata = {
  title: "Resources — Melos Prime Sanctuary",
};

export default function ResourcesPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">Resources</h1>
      <p className="text-gray-700">
        Scriptures, blueprints, and daily rhythms for a consecrated laboratory.
      </p>

      <section className="rounded-2xl border p-5 bg-white space-y-3">
        <h2 className="font-semibold">Daily Rhythm</h2>
        <ul className="list-disc pl-5 text-gray-700 space-y-1">
          <li><strong>Morning:</strong> Thanksgiving & dedication (Psalm 5:3)</li>
          <li><strong>Noon:</strong> Strength & wisdom (Psalm 55:17)</li>
          <li><strong>Night:</strong> Review & repentance (Psalm 4:4)</li>
        </ul>
      </section>

      <section className="rounded-2xl border p-5 bg-white space-y-3">
        <h2 className="font-semibold">Scripture Anchors</h2>
        <ul className="list-disc pl-5 text-gray-700 space-y-1">
          <li>1 Corinthians 14:40 — Order.</li>
          <li>Proverbs 16:3 — Commit your work to the Lord.</li>
          <li>Colossians 3:23 — Work heartily, as for the Lord.</li>
        </ul>
      </section>
    </div>
  );
}
