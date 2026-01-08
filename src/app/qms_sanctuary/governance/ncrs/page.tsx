"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

/**
 * Non-Conformance Resolution Chamber
 * - Where vessels record, review, and resolve deviations.
 * - Persistent living scroll via localStorage.
 * - Spirit-led reflection: “Restore that which is broken…”
 */

interface NCR {
  id: number;
  timestamp: string;
  description: string;
  status: "Pending" | "Resolved";
}

export default function NCRPage() {
  const [ncrs, setNCRs] = useState<NCR[]>([]);
  const [desc, setDesc] = useState("");
  
  // Load from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = localStorage.getItem("qms_ncrs");
    if (raw) {
      try {
        setNCRs(JSON.parse(raw));
      } catch {
        setNCRs([]);
      }
    }
  }, []);

  // Save to localStorage
  const saveNCRs = (updated: NCR[]) => {
    setNCRs(updated);
    localStorage.setItem("qms_ncrs", JSON.stringify(updated));
  };

  const addNCR = () => {
    if (!desc.trim()) return;
    const newNCR: NCR = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      description: desc.trim(),
      status: "Pending",
    };
    const updated = [newNCR, ...ncrs];
    saveNCRs(updated);
    setDesc("");
    if (typeof window !== "undefined") alert("⚠️ NCR recorded.");
  };

  const toggleStatus = (id: number) => {
    const updated = ncrs.map(ncr => ncr.id === id ? {...ncr, status: ncr.status === "Pending" ? "Resolved" : "Pending"} : ncr);
    saveNCRs(updated);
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
        <h1 className="text-3xl font-bold text-blue-900">⚠️ Non-Conformance Resolution Chamber</h1>
        <p className="italic text-gray-600">“Examine yourselves, whether ye be in the faith…” — 2 Cor 13:5</p>
        <Link href="/qms_sanctuary/governance" className="text-purple-700 underline mt-2 inline-block">
          🏛 Back to Governance Gate
        </Link>
      </header>

      {/* Add New NCR */}
      <section className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold">Record a New Non-Conformance</h2>
        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Describe the deviation or issue…"
          className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
        />
        <div className="flex justify-end">
          <Button onClick={addNCR} className="bg-gold text-white hover:bg-yellow-600">
            Record NCR
          </Button>
        </div>
      </section>

      {/* NCR List */}
      <section className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold">Recorded NCRs</h2>
        {ncrs.length === 0 ? (
          <p className="text-gray-500 italic">No non-conformances recorded yet.</p>
        ) : (
          <ul className="space-y-3">
            {ncrs.map(ncr => (
              <li
                key={ncr.id}
                className={`p-4 border rounded-xl flex justify-between items-center ${
                  ncr.status === "Resolved" ? "bg-green-50 border-green-400" : "bg-red-50 border-red-400"
                }`}
              >
                <div>
                  <p className="font-medium">{ncr.description}</p>
                  <p className="text-sm text-gray-600">Recorded: {new Date(ncr.timestamp).toLocaleString()}</p>
                  <p className="text-sm text-gray-700">Status: <span className="font-semibold">{ncr.status}</span></p>
                </div>
                <Button
                  onClick={() => toggleStatus(ncr.id)}
                  variant="outline"
                  className="h-10 self-start"
                >
                  {ncr.status === "Pending" ? "Resolve" : "Reopen"}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Spirit Reflection */}
      <footer className="text-center text-gray-600 mt-6 italic">
        “Restore that which is broken and make all things decently and in order.” — 1 Cor 14:40
      </footer>
    </motion.div>
  );
}
