// components/AltarOfIncense.tsx
"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export default function AltarOfIncense() {
  const [clouds, setClouds] = useState<string[]>([]);

  const offerIncense = () => {
    setClouds([...clouds, "🌸"]);
    alert("🕊️ Your prayers rise before the Lord like incense ✨ — Revelation 8:4");
  };

  return (
    <div className="sanctuary-section text-center bg-gradient-to-t from-pink-50 to-yellow-50">
      <h3 className="sanctuary-heading text-pink-700 mb-4">🌸 Altar of Incense</h3>

      <div className="flex flex-wrap justify-center gap-3 min-h-[48px] mb-4">
        {clouds.map((cloud, i) => (
          <motion.span
            key={i}
            className="text-2xl"
            initial={{ y: 10, opacity: 0.5 }}
            animate={{ y: -10, opacity: 1 }}
            transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse", delay: i * 0.2 }}
          >
            {cloud}
          </motion.span>
        ))}
      </div>

      <button
        onClick={offerIncense}
        className="mt-2 px-5 py-2 bg-pink-600 text-white rounded-lg shadow hover:bg-pink-700 transition font-semibold"
      >
        Offer Incense
      </button>

      <p className="mt-4 text-gray-700 text-sm italic">
        “Let my prayer be set before You as incense...” — Psalm 141:2
      </p>
    </div>
  );
}
