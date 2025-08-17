"use client"

export default function HaloIndicator({ active }: { active: boolean }) {
  return (
    <div
      className={`
        w-4 h-4 rounded-full mx-2 inline-block
        ${active ? "bg-yellow-400 shadow-lg shadow-yellow-300 animate-pulse" : "bg-gray-400"}
      `}
    />
  )
}
