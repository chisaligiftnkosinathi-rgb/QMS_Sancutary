"use client";

import { useState } from "react";

export default function ArkOfCovenant() {
  const [tablets, setTablets] = useState(["📜", "📜"]);   // Ten Commandments
  const [manna, setManna] = useState(["🍯"]);            // Hidden manna
  const [rod, setRod] = useState(["🌱"]);                // Aaron’s rod that budded

  const handlePurge = (type: "tablets" | "manna" | "rod") => {
    const confirm = window.confirm(`⚠️ Are you sure you want to purge ALL items in ${type}? This cannot be undone.`);
    if (!confirm) return;

    if (type === "tablets") setTablets([]);
    if (type === "manna") setManna([]);
    if (type === "rod") setRod([]);
  };

  return (
    <div className="p-6 border-2 border-yellow-700 rounded-2xl shadow-xl bg-yellow-100 mt-8">
      <h3 className="text-2xl font-cinzel text-yellow-800 mb-3 text-center">
        🌟 Ark of the Covenant
      </h3>
      <p className="text-center text-gray-700 italic mb-6">
        “There I will meet with thee, and I will commune with thee from above the mercy seat.” — Exodus 25:22
      </p>

      {/* Tablets of Testimony */}
      <section className="mb-6">
        <h4 className="font-semibold text-yellow-900">📜 Tablets of the Law</h4>
        <div className="flex gap-2 text-xl mt-2">{tablets.map((t, i) => <span key={i}>{t}</span>)}</div>
        <button
          onClick={() => handlePurge("tablets")}
          className="mt-2 px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition"
        >
          Purge Tablets
        </button>
      </section>

      {/* Pot of Manna */}
      <section className="mb-6">
        <h4 className="font-semibold text-yellow-900">🍯 Hidden Manna</h4>
        <div className="flex gap-2 text-xl mt-2">{manna.map((m, i) => <span key={i}>{m}</span>)}</div>
        <button
          onClick={() => handlePurge("manna")}
          className="mt-2 px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition"
        >
          Purge Manna
        </button>
      </section>

      {/* Aaron’s Rod */}
      <section>
        <h4 className="font-semibold text-yellow-900">🌱 Aaron’s Rod</h4>
        <div className="flex gap-2 text-xl mt-2">{rod.map((r, i) => <span key={i}>{r}</span>)}</div>
        <button
          onClick={() => handlePurge("rod")}
          className="mt-2 px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition"
        >
          Purge Rod
        </button>
      </section>
    </div>
  );
}
