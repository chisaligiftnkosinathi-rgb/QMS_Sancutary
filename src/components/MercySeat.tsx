// src/components/MercySeat.tsx
import React from "react";

export default function MercySeat() {
  return (
    <div className="p-6 bg-yellow-100 border-4 border-yellow-500 rounded-2xl shadow-lg text-center">
      <h2 className="text-2xl font-bold text-yellow-800">Mercy Seat</h2>
      <p className="mt-2 text-yellow-700">
        “There I will meet with you, and from above the mercy seat, from between
        the two cherubim… I will speak with you.” (Exodus 25:22)
      </p>
      <div className="mt-4 flex justify-center space-x-8">
        <span className="text-4xl">👼</span>
        <span className="text-4xl">👼</span>
      </div>
      <p className="mt-4 text-sm text-yellow-600">
        The throne of grace — approach with confidence (Hebrews 4:16).
      </p>
    </div>
  );
}
