// components/ArkOfCovenant.tsx
"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export default function ArkOfCovenant() {
  const [tablets, setTablets] = useState(["📜", "📜"]);   // Ten Commandments
  const [manna, setManna] = useState(["🍯"]);            // Hidden manna
  const [rod, setRod] = useState(["🌱"]);                // Aaron’s rod

  const handlePurge = (type: "tablets" | "manna" | "rod") => {
    const confirm = window.confirm(`⚠️ Are you sure you want to purge ALL items in ${type}? This cannot be undone.`);
    if (!confirm) return;

    if (type === "tablets") setTablets([]);
    if (type === "manna") setManna([]);
    if (type === "rod") setRod([]);
  };

  const renderItems = (items: string[]) =>
    items.map((item, i) => (
      <motion.span
        key={i}
        className="text-2xl"
        initial={{ y: 10, opacity: 0.5 }}
        animate={{ y: -5, opacity: 1 }}
        transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse", delay: i * 0.2 }}
      >
        {item}
      </motion.span>
    ));

  return (
    <div className="sanctuary-section bg-gradient-to-t from-yellow-50 to-yellow-100 text-center">
      <h3 className="sanctuary-heading text-yellow-800 mb-4">🌟 Ark of the Covenant</h3>
      <p className="text-gray-700 italic mb-6">
        “There I will meet with thee, and I will commune with thee from above the mercy seat.” — Exodus 25:22
      </p>

      {/* Tablets of Testimony */}
      <section className="mb-6">
        <h4 className="font-semibold text-yellow-900">📜 Tablets of the Law</h4>
        <div className="flex gap-3 justify-center mt-2">{renderItems(tablets)}</div>
        <button
          onClick={() => handlePurge("tablets")}
          className="mt-2 px-4 py-1 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          Purge Tablets
        </button>
      </section>

      {/* Pot of Manna */}
      <section className="mb-6">
        <h4 className="font-semibold text-yellow-900">🍯 Hidden Manna</h4>
        <div className="flex gap-3 justify-center mt-2">{renderItems(manna)}</div>
        <button
          onClick={() => handlePurge("manna")}
          className="mt-2 px-4 py-1 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          Purge Manna
        </button>
      </section>

      {/* Aaron’s Rod */}
      <section>
        <h4 className="font-semibold text-yellow-900">🌱 Aaron’s Rod</h4>
        <div className="flex gap-3 justify-center mt-2">{renderItems(rod)}</div>
        <button
          onClick={() => handlePurge("rod")}
          className="mt-2 px-4 py-1 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          Purge Rod
        </button>
      </section>
    </div>
  );
}
