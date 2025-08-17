// src/components/ShekinahGlory.tsx
import React from "react";

export default function ShekinahGlory() {
  return (
    <div className="p-8 bg-gradient-to-r from-purple-700 via-pink-500 to-yellow-400 rounded-2xl shadow-2xl text-center text-white animate-pulse">
      <h2 className="text-3xl font-bold mb-4">Shekinah Glory</h2>
      <p className="mb-6 text-lg">
        “Then the cloud covered the tent of meeting, and the glory of the LORD
        filled the tabernacle.” (Exodus 40:34)
      </p>
      <div className="flex justify-center space-x-6 text-5xl">
        <span>🌟</span>
        <span>🔥</span>
        <span>🌟</span>
      </div>
      <p className="mt-6 italic text-sm">
        The Presence rests here — the culmination of consecration.
      </p>
    </div>
  );
}
