"use client"

import { useState } from "react"

export default function ReConsecrateButton({
  section,
  onConsecrate,
}: {
  section: string
  onConsecrate: (section: string) => void
}) {
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    setLoading(true)
    await new Promise((res) => setTimeout(res, 1500)) // simulate prayer
    setLoading(false)
    onConsecrate(section)
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`
        px-4 py-2 mt-2 rounded-lg font-semibold transition-all duration-500
        ${loading ? "bg-gray-400 text-white cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}
      `}
    >
      {loading ? "Praying..." : `Re-Consecrate ${section}`}
    </button>
  )
}
