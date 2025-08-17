"use client"

import { useState } from "react"

export default function ArkOfCovenant() {
  const [tablets, setTablets] = useState(["📜", "📜"])   // Ten Commandments
  const [manna, setManna] = useState(["🍯"])             // Hidden manna
  const [rod, setRod] = useState(["🌱"])                 // Aaron’s rod that budded

  const handlePurge = (type: "tablets" | "manna" | "rod") => {
    const confirm = window.confirm(`⚠️ Are you sure you want to purge ALL items in ${type}? This cannot be undone.`)
    if (!confirm) return

    if (type === "tablets") setTablets([])
    if (type === "manna") setManna([])
    if (type === "rod") setRod([])
  }

  return (
    <div className="p-4 border-2 border-yellow-700 rounded-2xl shadow-lg bg-yellow-100 mt-6">
      <h3 className="text-lg font-bold mb-2">🌟 Ark of the Covenant</h3>
      <p className="text-sm text-gray-700 mb-3">
        “There I will meet with thee, and I will commune with thee from above the mercy seat.” (Ex. 25:22)
      </p>

      {/* Tablets of Testimony */}
      <div className="mb-3">
        <h4 className="font-semibold">📜 Tablets of the Law</h4>
        <div className="flex gap-2">{tablets.map((t, i) => <span key={i}>{t}</span>)}</div>
        <button onClick={() => handlePurge("tablets")} className="mt-1 px-2 py-1 text-xs bg-red-500 text-white rounded">
          Purge Tablets
        </button>
      </div>

      {/* Pot of Manna */}
      <div className="mb-3">
        <h4 className="font-semibold">🍯 Hidden Manna</h4>
        <div className="flex gap-2">{manna.map((m, i) => <span key={i}>{m}</span>)}</div>
        <button onClick={() => handlePurge("manna")} className="mt-1 px-2 py-1 text-xs bg-red-500 text-white rounded">
          Purge Manna
        </button>
      </div>

      {/* Aaron’s Rod */}
      <div>
        <h4 className="font-semibold">🌱 Aaron’s Rod</h4>
        <div className="flex gap-2">{rod.map((r, i) => <span key={i}>{r}</span>)}</div>
        <button onClick={() => handlePurge("rod")} className="mt-1 px-2 py-1 text-xs bg-red-500 text-white rounded">
          Purge Rod
        </button>
      </div>
    </div>
  )
}
