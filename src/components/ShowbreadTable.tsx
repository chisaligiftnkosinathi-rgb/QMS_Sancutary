"use client"

import { useState } from "react"

export default function ShowbreadTable() {
  const [loaves, setLoaves] = useState<string[]>(Array(12).fill("🍞"))

  const handleRenew = () => {
    setLoaves(Array(12).fill("🍞"))
    alert("The Bread of the Presence has been renewed ✨")
  }

  return (
    <div className="p-4 border rounded-2xl shadow-md bg-amber-50 mb-4">
      <h3 className="font-semibold mb-2">🍞 Table of Showbread</h3>
      <div className="grid grid-cols-6 gap-2 text-lg">
        {loaves.map((loaf, i) => (
          <span key={i} className="text-center">{loaf}</span>
        ))}
      </div>
      <button
        onClick={handleRenew}
        className="mt-3 px-3 py-1 bg-amber-500 text-white rounded-lg shadow"
      >
        Renew Bread
      </button>
    </div>
  )
}
