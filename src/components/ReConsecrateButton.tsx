"use client"

import { useState } from "react"

export default function ReConsecrateButton({ section }: { section: string }) {
  const [loading, setLoading] = useState(false)
  const [justConsecrated, setJustConsecrated] = useState(false)

  async function handleClick() {
    setLoading(true)

    // simulate prayer consecration
    await new Promise((res) => setTimeout(res, 1500))

    setLoading(false)
    setJustConsecrated(true)

    // shimmer only for 3 seconds
    setTimeout(() => setJustConsecrated(false), 3000)
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`
        px-4 py-2 mt-2 rounded-lg font-semibold transition-all duration-500
        ${loading ? "bg-gray-400 text-white cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}
        ${justConsecrated ? "animate-pulse ring-4 ring-yellow-400 ring-offset-2" : ""}
      `}
    >
      {loading ? "Praying..." : `Re-Consecrate ${section}`}
    </button>
  )
}
