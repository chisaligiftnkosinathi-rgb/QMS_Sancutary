"use client"; // Render entirely on the client for safety and memory efficiency

import dynamic from "next/dynamic";
import { iso17025Clauses } from "@/data/iso17025";

// Dynamically import the checklist to defer rendering and avoid heavy server-side memory use
const Checklist = dynamic(() => import("@/components/Checklist"), { ssr: false });

export default function ISO17025Page() {
  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">⚗️ ISO/IEC 17025 — Laboratory Excellence</h1>
      <p className="opacity-80">
        Align your lab with impartiality, traceability, validated methods, measurement uncertainty (MU),
        and validity of results. <br />
        “Whatever you do, work at it with all your heart, as working for the Lord.” — Colossians 3:23
      </p>

      <Checklist standard="ISO 17025" clauses={iso17025Clauses} />

      <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-700">
        “The heart of the discerning acquires knowledge, for the ears of the wise seek it out.” — Proverbs 18:15
      </blockquote>
    </main>
  );
}
