"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

/**
 * Reports & Records Chamber
 * - Vessels review QMS outcomes, historical audits, and continuous improvement.
 * - Persistent storage of review notes via localStorage.
 * - Spirit-led reflection: “Examine, learn, and refine all things.”
 */

interface ReportEntry {
  id: number;
  timestamp: string;
  title: string;
  notes: string;
}

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportEntry[]>([]);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");

  // Load reports from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = localStorage.getItem("qms_reports_records");
    if (raw) {
      try {
        setReports(JSON.parse(raw));
      } catch {
        setReports([]);
      }
    }
  }, []);

  // Save reports
  const saveReports = (updated: ReportEntry[]) => {
    setReports(updated);
    localStorage.setItem("qms_reports_records", JSON.stringify(updated));
  };

  const addReport = () => {
    if (!title.trim() || !notes.trim()) return;
    const newReport: ReportEntry = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      title: title.trim(),
      notes: notes.trim(),
    };
    const updated = [newReport, ...reports];
    saveReports(updated);
    setTitle("");
    setNotes("");
    if (typeof window !== "undefined") alert("✅ Report entry saved.");
  };

  return (
    <motion.div
      className="max-w-6xl mx-auto p-6 space-y-8"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
    >
      {/* Chamber Header */}
      <header className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-blue-900">📊 Reports & Records Chamber</h1>
        <p className="italic text-gray-600">“Let all things be done decently and in order.” — 1 Cor 14:40</p>
        <p className="text-sm text-gray-700 mt-2">
          Here the vessel examines past audits, NCRs, management reviews, and continuous improvement scrolls.
        </p>
      </header>

      {/* Add Report Entry */}
      <section className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold">Record a New Report</h2>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Report Title"
          className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Enter observations, outcomes, and notes…"
          className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={4}
        />
        <div className="flex justify-end">
          <Button onClick={addReport} className="bg-gold text-white hover:bg-yellow-600">
            Save Report
          </Button>
        </div>
      </section>

      {/* Display Reports */}
      <section className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold">Sealed Reports & Records</h2>
        {reports.length === 0 ? (
          <p className="text-gray-500 italic">No report entries recorded yet.</p>
        ) : (
          <ul className="space-y-3">
            {reports.map((r) => (
              <li key={r.id} className="p-4 border rounded-xl bg-blue-50 border-blue-300">
                <h3 className="font-semibold text-gray-800">{r.title}</h3>
                <p className="text-gray-700 mt-1">{r.notes}</p>
                <p className="text-sm text-gray-600 mt-1">Recorded: {new Date(r.timestamp).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Spirit Reflection */}
      <footer className="text-center text-gray-600 mt-6 italic">
        “Examine, learn, and refine all things within the Sanctuary for excellence and obedience.”
      </footer>
    </motion.div>
  );
}
