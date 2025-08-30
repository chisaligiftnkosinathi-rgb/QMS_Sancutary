"use client";

import { useState, useEffect } from "react";
import HaloIndicator from "@/components/HaloIndicator";

type CAPA = {
  id: string;
  auditId?: string; // optional link to audit
  issue: string;
  rootCause: string;
  action: string;
  owner: string;
  status: "Open" | "In Progress" | "Closed";
  dateRaised: string;
  targetDate: string;
};

export default function CAPAPage() {
  const storageKey = "capa:records";
  const [capas, setCapas] = useState<CAPA[]>([]);

  // Load CAPAs from localStorage
  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    if (raw) setCapas(JSON.parse(raw));
  }, []);

  // Save CAPAs on change
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(capas));
  }, [capas]);

  const addCAPA = () => {
    const newCAPA: CAPA = {
      id: crypto.randomUUID(),
      auditId: "",
      issue: "",
      rootCause: "",
      action: "",
      owner: "",
      status: "Open",
      dateRaised: new Date().toISOString().slice(0, 10),
      targetDate: new Date(new Date().setDate(new Date().getDate() + 30))
        .toISOString()
        .slice(0, 10),
    };
    setCapas([newCAPA, ...capas]);
  };

  return (
    <main className="p-8 space-y-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold">🛠️ CAPA Tracker</h1>

      {/* Spirit-led visual indicator */}
      <HaloIndicator day={7} />

      <p className="text-gray-600">
        This CAPA Tracker ensures all corrective and preventive actions are documented, assigned, and resolved in reverence to Christ. 
        “Whatever you do, work heartily, as for the Lord.” — Colossians 3:23
      </p>

      <button
        onClick={addCAPA}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        + Add CAPA
      </button>

      <div className="overflow-x-auto rounded-2xl border mt-6">
        <table className="w-full border-collapse border text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2">Audit ID</th>
              <th className="border px-3 py-2">Issue</th>
              <th className="border px-3 py-2">Root Cause</th>
              <th className="border px-3 py-2">Action</th>
              <th className="border px-3 py-2">Owner</th>
              <th className="border px-3 py-2">Status</th>
              <th className="border px-3 py-2">Date Raised</th>
              <th className="border px-3 py-2">Target Date</th>
              <th className="border px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {capas.map((capa) => (
              <tr key={capa.id}>
                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={capa.auditId}
                    placeholder="Audit ID (optional)"
                    onChange={(e) =>
                      updateCAPA(capas, setCapas, capa.id, { auditId: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={capa.issue}
                    placeholder="Describe the issue"
                    onChange={(e) =>
                      updateCAPA(capas, setCapas, capa.id, { issue: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={capa.rootCause}
                    placeholder="Root cause"
                    onChange={(e) =>
                      updateCAPA(capas, setCapas, capa.id, { rootCause: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={capa.action}
                    placeholder="Corrective action"
                    onChange={(e) =>
                      updateCAPA(capas, setCapas, capa.id, { action: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={capa.owner}
                    placeholder="Owner"
                    onChange={(e) =>
                      updateCAPA(capas, setCapas, capa.id, { owner: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <select
                    className="w-full border rounded px-2 py-1"
                    value={capa.status}
                    onChange={(e) =>
                      updateCAPA(capas, setCapas, capa.id, { status: e.target.value as CAPA["status"] })
                    }
                  >
                    <option>Open</option>
                    <option>In Progress</option>
                    <option>Closed</option>
                  </select>
                </td>
                <td className="border px-3 py-2">
                  <input
                    type="date"
                    className="w-full border rounded px-2 py-1"
                    value={capa.dateRaised}
                    onChange={(e) =>
                      updateCAPA(capas, setCapas, capa.id, { dateRaised: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <input
                    type="date"
                    className="w-full border rounded px-2 py-1"
                    value={capa.targetDate}
                    onChange={(e) =>
                      updateCAPA(capas, setCapas, capa.id, { targetDate: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2 space-x-2">
                  <button
                    className="text-green-600 hover:underline"
                    onClick={() => alert(`Updating CAPA ${capa.issue || "record"}`)}
                  >
                    Update
                  </button>
                  <button
                    className="text-red-600 hover:underline"
                    onClick={() => removeCAPA(capas, setCapas, capa.id)}
                  >
                    Archive
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-sm italic text-gray-500">
        ✨ “Commit your work to the Lord, and your plans will be established.” — Proverbs 16:3
      </p>
    </main>
  );
}

// Helpers
function updateCAPA(capas: CAPA[], setCapas: (v: CAPA[]) => void, id: string, patch: Partial<CAPA>) {
  setCapas(capas.map((c) => (c.id === id ? { ...c, ...patch } : c)));
}

function removeCAPA(capas: CAPA[], setCapas: (v: CAPA[]) => void, id: string) {
  setCapas(capas.filter((c) => c.id !== id));
}
