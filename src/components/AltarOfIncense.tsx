"use client";

import { useState } from "react";

export default function AltarOfIncense() {
  const [clouds, setClouds] = useState<string[]>([]);

  const offerIncense = () => {
    setClouds([...clouds, "🌸"]);
    alert("🕊️ Your prayers rise before the Lord like incense ✨ — Revelation 8:4");
  };

  return (
    <div className="p-6 border-2 border-pink-200 rounded-2xl shadow-lg bg-pink-50 mb-6">
      <h3 className="text-xl font-cinzel text-pink-700 mb-3 text-center">
        🌸 Altar of Incense
      </h3>

      <div className="flex flex-wrap gap-2 justify-center text-2xl min-h-[48px]">
        {clouds.map((cloud, i) => (
          <span key={i} className="animate-pulse">{cloud}</span>
        ))}
      </div>

      <button
        onClick={offerIncense}
        className="mt-4 px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg shadow transition"
      >
        Offer Incense
      </button>

      <p className="mt-4 text-center text-gray-700 text-sm italic">
        “Let my prayer be set before You as incense...” — Psalm 141:2
      </p>
    </div>
  );
}
