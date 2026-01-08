"use client";

import { useState } from "react";
import { iso17025Clauses, iso9001Clauses } from "@/data/clauses";
import { useScrolls } from "@/context/ScrollContext";
import HaloIndicator from "@/components/HaloIndicator";

type ClauseItem = {
  id: string;
  text: string;
};

type AgendaItem = {
  id: string;
  text: string;
  clauseId?: string; // Optional link to clause
};

export default function ManagementReviewPage() {
  const { addScroll } = useScrolls();

  // Spirit-led: Combine ISO clauses into a single array
  const fixedClauses: ClauseItem[] = [...iso17025Clauses, ...iso9001Clauses];

  // Agenda items that are manually added by stewards
  const [agendaItems, setAgendaItems] = useState<AgendaItem[]>([]);

  const [newAgendaText, setNewAgendaText] = useState("");
  const [selectedClause, setSelectedClause] = useState("");

  // Add manual agenda item
  const addAgendaItem = () => {
    if (!newAgendaText.trim()) return;
    const newItem: AgendaItem = {
      id: Date.now().toString(),
      text: newAgendaText.trim(),
      clauseId: selectedClause || undefined,
    };
    setAgendaItems([newItem, ...agendaItems]);
    addScroll(`Added agenda item "${newAgendaText}" linked to clause ${selectedClause || "N/A"}`);
    setNewAgendaText("");
    setSelectedClause("");
  };

  // Remove manual agenda item
  const removeAgendaItem = (id: string) => {
    setAgendaItems(agendaItems.filter(item => item.id !== id));
    addScroll(`Removed agenda item ID ${id}`);
  };

  return (
    <main className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <h1 className="text-2xl font-bold">📑 Management Review</h1>
        <HaloIndicator day={7} />
      </div>

      <p className="text-gray-700">
        Agenda and records per ISO 17025 Clause 8.9 and ISO 9001 Clause 9.3. <br />
        “Let all things be done decently and in order.” — 1 Corinthians 14:40
      </p>

      {/* Manual Agenda Input */}
      <div className="flex flex-wrap gap-2 items-center">
        <input
          type="text"
          placeholder="New Agenda Item"
          className="border rounded px-2 py-1 flex-1 min-w-[200px]"
          value={newAgendaText}
          onChange={(e) => setNewAgendaText(e.target.value)}
        />
        <select
          className="border rounded px-2 py-1"
          value={selectedClause}
          onChange={(e) => setSelectedClause(e.target.value)}
        >
          <option value="">Link to Clause (optional)</option>
          {fixedClauses.map(clause => (
            <option key={clause.id} value={clause.id}>
              {clause.id} — {clause.text.slice(0, 50)}...
            </option>
          ))}
        </select>
        <button
          className="px-4 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
          onClick={addAgendaItem}
        >
          Add Agenda
        </button>
      </div>

      {/* Management Review Table */}
      <div className="overflow-x-auto rounded-2xl border mt-6">
        <table className="w-full border-collapse border text-sm table-auto">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2">Clause ID</th>
              <th className="border px-3 py-2">Clause Description</th>
              <th className="border px-3 py-2">Manual Agenda Items</th>
            </tr>
          </thead>
          <tbody>
            {fixedClauses.map(clause => (
              <tr key={clause.id} className="hover:bg-gray-50">
                <td className="border px-3 py-2 font-mono">{clause.id}</td>
                <td className="border px-3 py-2">{clause.text}</td>
                <td className="border px-3 py-2 space-y-1">
                  {agendaItems
                    .filter(item => item.clauseId === clause.id)
                    .map(item => (
                      <div key={item.id} className="flex justify-between items-center">
                        <span>{item.text}</span>
                        <button
                          className="text-red-600 hover:underline text-xs"
                          onClick={() => removeAgendaItem(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-700 mt-4">
        “Commit your work to the Lord, and your plans will be established.” — Proverbs 16:3
      </blockquote>
    </main>
  );
}
