"use client";

import { useState, useEffect } from "react";

type Equipment = {
  id: string;
  name: string;
  status: string;
  nextDue: string;
  certificate: string;
};

export default function EquipmentPage() {
  const storageKey = "equipment:records";
  const [equipment, setEquipment] = useState<Equipment[]>([]);

  // Load from localStorage
  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    if (raw) setEquipment(JSON.parse(raw));
  }, []);

  // Save to localStorage whenever equipment changes
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(equipment));
  }, [equipment]);

  // Add a new equipment placeholder
  const addEquipment = () => {
    const newEq: Equipment = {
      id: crypto.randomUUID(),
      name: "",
      status: "In Cal",
      nextDue: new Date().toISOString().slice(0, 10),
      certificate: "",
    };
    setEquipment([newEq, ...equipment]);
  };

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">⚗️ Equipment & Calibration</h1>
        <button
          onClick={addEquipment}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          + Add Equipment
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Asset ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Next Due</th>
              <th className="px-4 py-3">Certificate</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {equipment.map((eq) => (
              <tr key={eq.id} className="border-t">
                <td className="px-4 py-3">{eq.id}</td>
                <td className="px-4 py-3">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={eq.name}
                    placeholder="Equipment Name"
                    onChange={(e) =>
                      updateEquipment(equipment, setEquipment, eq.id, { name: e.target.value })
                    }
                  />
                </td>
                <td className="px-4 py-3">
                  <select
                    className="w-full border rounded px-2 py-1"
                    value={eq.status}
                    onChange={(e) =>
                      updateEquipment(equipment, setEquipment, eq.id, { status: e.target.value })
                    }
                  >
                    <option>In Cal</option>
                    <option>Due Soon</option>
                    <option>Out of Cal</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <input
                    type="date"
                    className="w-full border rounded px-2 py-1"
                    value={eq.nextDue}
                    onChange={(e) =>
                      updateEquipment(equipment, setEquipment, eq.id, { nextDue: e.target.value })
                    }
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    className="w-full border rounded px-2 py-1 text-blue-600"
                    value={eq.certificate}
                    placeholder="Certificate File"
                    onChange={(e) =>
                      updateEquipment(equipment, setEquipment, eq.id, { certificate: e.target.value })
                    }
                  />
                </td>
                <td className="px-4 py-3 space-x-2">
                  <button
                    className="text-green-600 hover:underline"
                    onClick={() => alert(`Viewing ${eq.name || "equipment"}`)}
                  >
                    View
                  </button>
                  <button
                    className="text-red-600 hover:underline"
                    onClick={() => removeEquipment(equipment, setEquipment, eq.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// Helpers
function updateEquipment(
  list: Equipment[],
  setList: (v: Equipment[]) => void,
  id: string,
  patch: Partial<Equipment>
) {
  setList(list.map((item) => (item.id === id ? { ...item, ...patch } : item)));
}

function removeEquipment(
  list: Equipment[],
  setList: (v: Equipment[]) => void,
  id: string
) {
  setList(list.filter((item) => item.id !== id));
}
