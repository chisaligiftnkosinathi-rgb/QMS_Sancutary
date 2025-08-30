"use client";

import { useState } from "react";

export default function ReConsecrateButton({ section }: { section: string }) {
  const [loading, setLoading] = useState(false);
  const [sealed, setSealed] = useState(false);

  async function handleClick() {
    setLoading(true);

    // Simulate priestly intercession
    await new Promise((res) => setTimeout(res, 1500));

    setLoading(false);
    setSealed(true);

    // Shimmer of glory for 3 seconds
    setTimeout(() => setSealed(false), 3000);
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`
        px-4 py-2 mt-2 rounded-lg font-semibold transition-all duration-500
        ${loading ? "bg-gray-400 text-white cursor-not-allowed" : "bg-indigo-600 text-white hover:bg-indigo-700"}
        ${sealed ? "animate-pulse ring-4 ring-yellow-400 ring-offset-2" : ""}
      `}
    >
      {loading
        ? "🕊️ Praying..."
        : `🔄 Re-Consecrate ${section}`}
    </button>
  );
}
