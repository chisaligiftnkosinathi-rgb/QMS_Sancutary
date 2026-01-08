"use client";

import Link from "next/link";
import HaloIndicator from "@/components/HaloIndicator";

export default function RootPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 space-y-10 bg-gray-50">
      
      {/* Welcome & Identity */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-blue-900">🏛 Melos Prime Sanctuary</h1>
        <p className="text-lg italic text-gray-700">
          Welcome, steward — consecrated to the Lord Jesus Christ
        </p>
        <HaloIndicator day={1} />
      </div>

      {/* Breath of the Spirit / Prayer */}
      <div className="max-w-xl p-6 bg-white rounded-2xl shadow-lg text-center space-y-3">
        <p className="italic text-gray-600">
          “All our work flows from worship. Let every heart align with the Father’s will.”
        </p>
        <p className="font-semibold text-blue-900">
          Sanctify your steps, steward. Begin in reverence.
        </p>
      </div>

      {/* Navigation Gates */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        <Link
          href="/dashboard"
          className="p-6 bg-gold text-white text-center rounded-2xl shadow-lg hover:bg-blue-900 hover:text-gold transition"
        >
          📜 Sanctuary (QMS Home)
        </Link>

        <Link
          href="/governance"
          className="p-6 bg-blue-600 text-white text-center rounded-2xl shadow-lg hover:bg-blue-900 transition"
        >
          🏛 Governance
        </Link>

        <Link
          href="/qms_sanctuary"
          className="p-6 bg-emerald-600 text-white text-center rounded-2xl shadow-lg hover:bg-emerald-900 transition"
        >
          🕊️ Dashboard / Main Sanctuary
        </Link>
      </div>

      {/* Footer / Soli Deo Gloria */}
      <div className="text-center text-sm italic text-gray-500 mt-8">
        ✨ Soli Deo Gloria — To God alone be the glory ✨
      </div>
    </div>
  );
}
