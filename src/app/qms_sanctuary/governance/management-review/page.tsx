"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

/**
 * Management Review Chamber
 * - Vessels review performance, compliance, and improvements.
 * - Persistent review notes via localStorage.
 * - Spirit-led reflection: “Examine, reflect, and align all things.”
 */

interface ReviewEntry {
  id: number;
  timestamp: string;
  notes: string;
}

export default function ManagementReviewPage() {
  const [entries, setEntries] = useState<ReviewEntry[]>([]);
  const [notes, setNotes] = useState("");

  // Load entries from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = localStorage.getItem("qms_management_reviews");
    if (raw) {
      try {
        setEntries(JSON.parse(raw));
      } catch {
        setEntries([]);
      }
    }
  }, []);

  // Save entries
  const saveEntries = (updated: ReviewEntry[]) => {
    setEntries(updated);
    localStorage.setItem("qms_management_reviews", JSON.stringify(updated));
  };

  const addEntry = () => {
    if (!notes.trim()) return;
    const newEntry: ReviewEntry = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      notes: notes.trim(),
    };
    const updated = [newEntry, ...entries];
    saveEntries(updated);
    setNotes("");
    if (typeof window !== "undefined") alert("✅ Review entry saved.");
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
        <h1 className="text-3xl font-bold text-blue-900">👑 Management Review Chamber</h1>
        <p className="italic text-gray-600">“Let all things be done decently and in order.” — 1 Cor 14:40</p>
        <p className="text-sm text-gray-700 mt-2">
          Here the vessel evaluates the Sanctuary systems, governance, and alignment with divine order.
        </p>
      </header>

      {/* Add Review Entry */}
      <section className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold">Record a New Review Entry</h2>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Enter your observations and reflections…"
          className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={4}
        />
        <div className="flex justify-end">
          <Button onClick={addEntry} className="bg-gold text-white hover:bg-yellow-600">
            Save Entry
          </Button>
        </div>
      </section>

      {/* Review Entries */}
      <section className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold">Recorded Management Reviews</h2>
        {entries.length === 0 ? (
          <p className="text-gray-500 italic">No review entries recorded yet.</p>
        ) : (
          <ul className="space-y-3">
            {entries.map(entry => (
              <li key={entry.id} className="p-4 border rounded-xl bg-blue-50 border-blue-300">
                <p className="text-gray-800">{entry.notes}</p>
                <p className="text-sm text-gray-600 mt-1">Recorded: {new Date(entry.timestamp).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Spirit Reflection */}
      <footer className="text-center text-gray-600 mt-6 italic">
        “Examine, reflect, and align all things in the Sanctuary for excellence and obedience.”
      </footer>
    </motion.div>
  );
}
