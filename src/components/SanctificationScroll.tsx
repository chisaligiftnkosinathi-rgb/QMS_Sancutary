"use client";
import { useEffect, useState } from "react";

export default function SanctificationScroll() {
  const [archivedAt, setArchivedAt] = useState<string>("");

  useEffect(() => {
    // Only runs on the client, ensuring harmony between renders
    setArchivedAt(new Date().toLocaleString());
  }, []);

  return (
    <div className="bg-gold/10 border-l-4 border-gold p-6 rounded-xl shadow-md space-y-4">
      <h2 className="text-2xl font-bold text-gold">🕊️ Sanctification Prayer Scroll</h2>
      <p className="text-gray-800 italic">
        “Father, we consecrate this work, these records, and every act within this QMS Sanctuary
        to You. May every audit, every corrective action, every training, and every competency
        align with Your will. May Your glory be reflected in our diligence and our obedience.”
      </p>

      {archivedAt && (
        <p className="text-gray-600">
          ✨ Permanent testimony archived on: {archivedAt}
        </p>
      )}

      <p className="text-gray-600 italic">
        “Whatever you do, work heartily, as for the Lord.” — Colossians 3:23
      </p>
    </div>
  );
}
