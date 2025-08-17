"use client"

import { useState } from "react"

export default function AltarOfIncense() {
  const [incense, setIncense] = useState<string[]>([])

  const offerIncense = () => {
    setIncense([...incense, "🌸"])
    alert("Your prayers rise before the Lord like incense ✨ (Rev 8:4)")
  }

  return (
    <div className="p-4 border rounded-2xl shadow-md bg-pink-50 mb-4">
      <h3 className="font-semibold mb-2">🌸 Altar of Incense</h3>

      <div className="flex flex-wrap gap-2 text-lg min-h-[40px]">
        {incense.map((cloud, i) => (
          <span key={i} className="animate-pulse">{cloud}</span>
        ))}
      </div>

      <button
        onClick={offerIncense}
        className="mt-3 px-3 py-1 bg-pink-500 text-white rounded-lg shadow"
      >
        Offer Incense
      </button>

      <p className="mt-2 text-gray-600 text-sm">
        “Let my prayer be set before You as incense...” (Psalm 141:2)
      </p>
    </div>
  )
}
