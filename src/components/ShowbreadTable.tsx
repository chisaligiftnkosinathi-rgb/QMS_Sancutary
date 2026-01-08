// components/ShowbreadTable.tsx
"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export default function ShowbreadTable() {
  const [loaves, setLoaves] = useState<string[]>(Array(12).fill("🍞"));

  const handleRenew = () => {
    setLoaves(Array(12).fill("🍞"));
    alert("✨ The Bread of the Presence has been renewed ✨");
  };

  return (
    <div className="p-4 rounded-2xl shadow-lg bg-amber-100 w-full max-w-xl text-center">
      <h3 className="text-lg font-semibold mb-3">🍞 Table of Showbread</h3>
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 justify-items-center mb-3">
        {loaves.map((loaf, i) => (
          <motion.span
            key={i}
            className="text-2xl"
            initial={{ opacity: 0.5, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, repeat: Infinity, repeatType: "reverse", duration: 1.5 }}
            whileHover={{ scale: 1.2, textShadow: "0 0 8px var(--color-gold)" }}
          >
            {loaf}
          </motion.span>
        ))}
      </div>
      <button
        onClick={handleRenew}
        className="mt-2 px-4 py-1 bg-yellow-500 text-white font-semibold rounded-lg shadow hover:bg-yellow-600 transition"
      >
        Renew Bread
      </button>
    </div>
  );
}
