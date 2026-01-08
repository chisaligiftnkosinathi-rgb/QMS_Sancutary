"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

type NcrEntry = {
  id: number;
  checklistId: number;
  gate: string;
  issue: string;
  timestamp: string;
  resolved: boolean;
  action?: string;
};

type ChecklistItem = {
  id: number;
  gate: string;
  description: string;
};

export default function AuditChamberPage() {
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [ncrs, setNcrs] = useState<NcrEntry[]>([]);
  const [showOnlyNCRs, setShowOnlyNCRs] = useState(false);
  const [newAction, setNewAction] = useState<string>("");

  // Initialize checklist gates
  useEffect(() => {
    const initialChecklist: ChecklistItem[] = [
      { id: 1, gate: "Outer Court", description: "Examine order and readiness" },
      { id: 2, gate: "Holy Place", description: "Check all sacred vessels" },
      { id: 3, gate: "Holy of Holies", description: "Ensure Ark alignment" },
      { id: 4, gate: "Treasury", description: "Verify scrolls and resources" },
    ];
    setChecklist(initialChecklist);
  }, []);

  // Save NCRs to localStorage for persistence
  useEffect(() => {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem("audit_chamber_ncrs");
      if (raw) {
        try {
          setNcrs(JSON.parse(raw));
        } catch {
          setNcrs([]);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("audit_chamber_ncrs", JSON.stringify(ncrs));
    }
  }, [ncrs]);

  const reportNCR = (item: ChecklistItem) => {
    const issue = prompt(`Report issue for ${item.gate}:`);
    if (issue) {
      const newNCR: NcrEntry = {
        id: Date.now(),
        checklistId: item.id,
        gate: item.gate,
        issue,
        timestamp: new Date().toISOString(),
        resolved: false,
      };
      setNcrs([newNCR, ...ncrs]);
      alert(`📜 NCR recorded for ${item.gate}`);
    }
  };

  const toggleResolved = (id: number) => {
    setNcrs(
      ncrs.map((n) => (n.id === id ? { ...n, resolved: !n.resolved } : n))
    );
  };

  const addAction = (id: number) => {
    const action = prompt("Add follow-up action:");
    if (action) {
      setNcrs(
        ncrs.map((n) => (n.id === id ? { ...n, action } : n))
      );
    }
  };

  const filteredChecklist = showOnlyNCRs
    ? checklist.filter((item) =>
        ncrs.some((n) => n.checklistId === item.id && !n.resolved)
      )
    : checklist;

  return (
    <motion.div
      className="space-y-10 max-w-5xl mx-auto p-6"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
    >
      {/* Audit Chamber Header */}
      <section className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-blue-900">🔍 Audit Chamber</h2>
        <p className="italic text-gray-600">
          “Examine yourselves, whether ye be in the faith…” — 2 Cor 13:5
        </p>
        <p className="text-sm text-gray-700 mt-2">
          Review each gate and document Non-Conformances (NCRs) to refine the Sanctuary.
        </p>
        <div className="mt-4">
          <button
            onClick={() => setShowOnlyNCRs(!showOnlyNCRs)}
            className="px-4 py-2 rounded-xl bg-blue-900 text-white hover:bg-gold transition"
          >
            {showOnlyNCRs ? "Show All Gates" : "Show Only NCRs"}
          </button>
        </div>
      </section>

      {/* Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredChecklist.map((item) => (
          <div
            key={item.id}
            className="p-4 border rounded-xl shadow hover:shadow-lg transition bg-white"
          >
            <h3 className="text-xl font-semibold mb-1">{item.gate}</h3>
            <p className="text-gray-600 mb-2">{item.description}</p>

            <button
              onClick={() => reportNCR(item)}
              className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Report NCR
            </button>

            {/* Show NCRs for this gate */}
            {ncrs
              .filter((n) => n.checklistId === item.id)
              .map((n) => (
                <div
                  key={n.id}
                  className={`mt-2 p-2 rounded-lg border ${
                    n.resolved ? "border-green-500 bg-green-100" : "border-red-500 bg-red-100"
                  }`}
                >
                  <p>
                    <span className="font-medium">{n.timestamp}</span> — {n.issue}
                  </p>
                  {n.action && <p className="italic text-gray-700">Action: {n.action}</p>}
                  <div className="flex gap-2 mt-1">
                    <button
                      onClick={() => toggleResolved(n.id)}
                      className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm"
                    >
                      {n.resolved ? "Mark Unresolved" : "Mark Resolved"}
                    </button>
                    <button
                      onClick={() => addAction(n.id)}
                      className="px-2 py-1 bg-blue-900 text-white rounded hover:bg-gold text-sm"
                    >
                      Add Action
                    </button>
                  </div>
                </div>
              ))}
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-6 text-center font-semibold text-gray-700">
        Total Gates: {checklist.length} | NCRs: {ncrs.length} | Resolved: {ncrs.filter(n => n.resolved).length}
      </div>

      {/* Navigation back */}
      <div className="mt-6 text-center">
        <Link
          href="/qms_sanctuary/governance"
          className="px-4 py-2 rounded-xl bg-blue-900 text-white hover:bg-gold transition"
        >
          ← Return to Governance Gate
        </Link>
      </div>
    </motion.div>
  );
}
