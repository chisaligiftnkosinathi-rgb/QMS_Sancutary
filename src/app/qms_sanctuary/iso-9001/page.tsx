"use client"; // Ensure client-side rendering for responsive updates

import dynamic from "next/dynamic";
import { iso9001Clauses } from "@/data/iso9001";

// Dynamically load the Checklist to defer heavy rendering
const Checklist = dynamic(() => import("@/components/Checklist"), { ssr: false });

export default function ISO9001Page() {
  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">📜 ISO 9001 — Quality Management</h1>
      <p className="opacity-80">
        Strengthen context, leadership, planning, support, operation, evaluation, and improvement. <br />
        “Commit to the Lord whatever you do, and he will establish your plans.” — Proverbs 16:3
      </p>

      <Checklist standard="ISO 9001" clauses={iso9001Clauses} />

      <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-700">
        “Do everything without grumbling or arguing, so that you may become blameless and pure.” — Philippians 2:14-15
      </blockquote>
    </main>
  );
}
