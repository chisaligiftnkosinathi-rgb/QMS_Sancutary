"use client";

import { useState } from "react";
import { ClauseItem, AgendaItem } from "@/types";
import { useScrolls } from "@/context/ScrollContext";

type AgendaModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: AgendaItem) => void;
  clauseOptions: ClauseItem[];
  initialItem?: AgendaItem;
};

export default function AgendaModal({ isOpen, onClose, onSave, clauseOptions, initialItem }: AgendaModalProps) {
  const { addScroll } = useScrolls();
  const [text, setText] = useState(initialItem?.text || "");
  const [clauseId, setClauseId] = useState(initialItem?.clauseId || "");

  const handleSave = () => {
    if (!text.trim()) return;
    const item: AgendaItem = {
      id: initialItem?.id || Date.now().toString(),
      text: text.trim(),
      clauseId: clauseId || undefined,
    };
    onSave(item);
    addScroll(`${initialItem ? "Edited" : "Added"} agenda item "${text}"`);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl p-6 max-w-md w-full space-y-4">
        <h2 className="text-xl font-bold">{initialItem ? "Edit Agenda Item" : "Add Agenda Item"}</h2>
        <input
          type="text"
          className="border rounded px-2 py-1 w-full"
          placeholder="Agenda item description"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <select
          className="border rounded px-2 py-1 w-full"
          value={clauseId}
          onChange={(e) => setClauseId(e.target.value)}
        >
          <option value="">Link to Clause (optional)</option>
          {clauseOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.id} — {c.text.slice(0, 50)}...
            </option>
          ))}
        </select>
        <div className="flex justify-end gap-2">
          <button className="px-4 py-1 border rounded" onClick={onClose}>
            Cancel
          </button>
          <button className="px-4 py-1 bg-blue-600 text-white rounded hover:bg-blue-700" onClick={handleSave}>
            {initialItem ? "Update" : "Add"}
          </button>
        </div>
      </div>
    </div>
  );
}
