"use client";

import { useEffect, useState } from "react";

type Capa = {
  id: string;
  date: string;
  source: "Audit" | "PT/ILC" | "QC" | "Client" | "Internal";
  description: string;
  rootCause: string;
  correctiveAction: string;
  effectivenessDate?: string;
  status: "Open" | "In Progress" | "Closed";
};

export default function CapaPage() {
  const [items, setItems] = useState<Capa[]>([]);
  const key = "capa:records";

  useEffect(() => {
    const raw = localStorage.getItem(key);
    if (raw) setItems(JSON.parse(raw));
  }, []);

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(items));
  }, [items]);

  const add = () => {
    setItems((x) => [
      {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        source: "Audit",
        description: "",
        rootCause: "",
        correctiveAction: "",
        status: "Open",
      },
      ...x,
    ]);
  };

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">CAPA Register</h1>
        <button onClick={add} className="px-4 py-2 rounded-xl border shadow-sm">Add CAPA</button>
      </div>

      <div className="grid gap-4">
        {items.map((c) => (
          <div key={c.id} className="rounded-2xl p-4 border shadow-sm bg-white">
            <div className="grid sm:grid-cols-3 gap-3">
              <label className="text-sm">
                <span className="block opacity-70">Date</span>
                <input className="w-full border rounded-lg p-2"
                  value={c.date}
                  onChange={(e) => update(items, setItems, c.id, { date: e.target.value })}
                />
              </label>
              <label className="text-sm">
                <span className="block opacity-70">Source</span>
                <select className="w-full border rounded-lg p-2"
                  value={c.source}
                  onChange={(e) => update(items, setItems, c.id, { source: e.target.value as Capa["source"] })}
                >
                  <option>Audit</option><option>PT/ILC</option><option>QC</option><option>Client</option><option>Internal</option>
                </select>
              </label>
              <label className="text-sm">
                <span className="block opacity-70">Status</span>
                <select className="w-full border rounded-lg p-2"
                  value={c.status}
                  onChange={(e) => update(items, setItems, c.id, { status: e.target.value as Capa["status"] })}
                >
                  <option>Open</option><option>In Progress</option><option>Closed</option>
                </select>
              </label>
            </div>

            <label className="text-sm block mt-3">
              <span className="block opacity-70">Nonconformity / Description</span>
              <textarea className="w-full border rounded-lg p-2"
                value={c.description}
                onChange={(e) => update(items, setItems, c.id, { description: e.target.value })}
              />
            </label>

            <label className="text-sm block mt-3">
              <span className="block opacity-70">Root Cause (e.g., 5-Whys)</span>
              <textarea className="w-full border rounded-lg p-2"
                value={c.rootCause}
                onChange={(e) => update(items, setItems, c.id, { rootCause: e.target.value })}
              />
            </label>

            <label className="text-sm block mt-3">
              <span className="block opacity-70">Corrective Action(s)</span>
              <textarea className="w-full border rounded-lg p-2"
                value={c.correctiveAction}
                onChange={(e) => update(items, setItems, c.id, { correctiveAction: e.target.value })}
              />
            </label>

            <label className="text-sm block mt-3">
              <span className="block opacity-70">Effectiveness Review Date</span>
              <input className="w-full border rounded-lg p-2"
                placeholder="YYYY-MM-DD"
                value={c.effectivenessDate ?? ""}
                onChange={(e) => update(items, setItems, c.id, { effectivenessDate: e.target.value })}
              />
            </label>
          </div>
        ))}
      </div>
    </main>
  );
}

function update(items: Capa[], setItems: (v: Capa[]) => void, id: string, patch: Partial<Capa>) {
  setItems(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
}
