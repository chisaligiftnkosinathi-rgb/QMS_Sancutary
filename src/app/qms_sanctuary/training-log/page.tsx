"use client";

import { useState } from "react";
import HaloIndicator from "@/components/HaloIndicator";
import Link from "next/link";

type Training = {
  staff: string;
  course: string;
  date: string;
  status: "Completed" | "In Progress";
  next: string;
  notes?: string;
};

const trainingRows: Training[] = [
  { staff: "A. Ndlovu", course: "ISO 17025 Awareness", date: "2025-07-01", status: "Completed", next: "2026-07-01", notes: "Excellent participation" },
  { staff: "T. Mokoena", course: "Pipette Calibration", date: "2025-06-15", status: "Completed", next: "2026-06-15", notes: "Needs refresher in 6 months" },
];

function StatusPill({ status, next }: { status: Training["status"]; next: string }) {
  const today = new Date();
  const nextDate = new Date(next);
  let bg = "bg-green-100 text-green-800";

  if (status === "In Progress") bg = "bg-amber-100 text-amber-800";
  if (nextDate < today) bg = "bg-red-100 text-red-800";

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${bg}`}>
      {status}
    </span>
  );
}

export default function TrainingLogPage() {
  const [rows, setRows] = useState(trainingRows);

  return (
    <main className="p-8 space-y-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold">📖 Training Log & QMS Alignment</h1>

      {/* Spirit-led visual indicator */}
      <HaloIndicator day={7} />

      <p className="text-gray-600">
        This Training Log reflects the holy flow of the QMS. Each session, attendance, and competency record is consecrated to maintain alignment with ISO/IEC 17025 and ISO 9001. 
        “Whatever you do, work heartily, as for the Lord.” — Colossians 3:23
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50 shadow-sm"
          onClick={() => alert("Spirit-led: Add Training feature coming soon.")}
        >
          + Add Training
        </button>
        <button
          className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50 shadow-sm"
          onClick={() => alert("Export to CSV/PDF coming soon.")}
        >
          ⭳ Export
        </button>
        <Link href="/qms_sanctuary" className="text-sm underline text-blue-700 hover:text-blue-900">
          ← Back to QMS Sanctuary
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Staff</th>
              <th className="px-4 py-3">Course</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Next Due</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3">Links</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.staff + r.course} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{r.staff}</td>
                <td className="px-4 py-3">{r.course}</td>
                <td className="px-4 py-3">{r.date}</td>
                <td className="px-4 py-3"><StatusPill status={r.status} next={r.next} /></td>
                <td className="px-4 py-3">{r.next}</td>
                <td className="px-4 py-3">{r.notes}</td>
                <td className="px-4 py-3">
                  <Link href="/capa" className="text-blue-700 underline text-xs hover:text-blue-900">CAPA</Link>
                  <span className="mx-1">|</span>
                  <Link href="/audit-tracker" className="text-blue-700 underline text-xs hover:text-blue-900">Audit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-sm italic text-gray-500">
        ✨ “Train up a child in the way he should go; even when he is old he will not depart from it.” — Proverbs 22:6
      </p>
    </main>
  );
}
