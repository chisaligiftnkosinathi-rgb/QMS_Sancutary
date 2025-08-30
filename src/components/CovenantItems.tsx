"use client";

import { useState, useEffect } from "react";

type Section = "tablets" | "manna" | "rod";

export default function CovenantItems() {
  const [tablets, setTablets] = useState<string[]>([]);
  const [manna, setManna] = useState<string[]>([]);
  const [rod, setRod] = useState<string[]>([]);

  const [input, setInput] = useState("");
  const [section, setSection] = useState<Section>("tablets");

  // Load saved items from localStorage on mount
  useEffect(() => {
    setTablets(JSON.parse(localStorage.getItem("tablets") || "[]"));
    setManna(JSON.parse(localStorage.getItem("manna") || "[]"));
    setRod(JSON.parse(localStorage.getItem("rod") || "[]"));
  }, []);

  // Save items to localStorage when they change
  useEffect(() => {
    localStorage.setItem("tablets", JSON.stringify(tablets));
    localStorage.setItem("manna", JSON.stringify(manna));
    localStorage.setItem("rod", JSON.stringify(rod));
  }, [tablets, manna, rod]);

  const handleAdd = () => {
    if (!input.trim()) return;
    if (section === "tablets") setTablets([...tablets, input]);
    if (section === "manna") setManna([...manna, input]);
    if (section === "rod") setRod([...rod, input]);
    setInput("");
  };

  const handleRemove = (type: Section, index: number) => {
    if (type === "tablets") setTablets(tablets.filter((_, i) => i !== index));
    if (type === "manna") setManna(manna.filter((_, i) => i !== index));
    if (type === "rod") setRod(rod.filter((_, i) => i !== index));
  };

  const handlePurge = (type: Section) => {
    if (type === "tablets") setTablets([]);
    if (type === "manna") setManna([]);
    if (type === "rod") setRod([]);
  };

  return (
    <div className="bg-white border-2 border-gray-300 rounded-xl p-4 mt-6 shadow-md">
      <h3 className="text-xl font-bold text-gray-700 mb-3">📜 Covenant Testimonies</h3>

      {/* Input Form */}
      <div className="flex gap-2 mb-4">
        <select
          value={section}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setSection(e.target.value as Section)
          }
          className="border p-2 rounded"
        >
          <option value="tablets">🪨 Tablets</option>
          <option value="manna">🍯 Manna</option>
          <option value="rod">🌿 Rod</option>
        </select>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add testimony..."
          className="border p-2 rounded flex-1"
        />
        <button
          onClick={handleAdd}
          className="bg-yellow-500 text-white px-3 py-2 rounded hover:bg-yellow-600"
        >
          ➕ Add
        </button>
      </div>

      {/* Display Items */}
      <ul className="space-y-4 text-gray-800">
        <li>
          🪨 <strong>Tablets</strong> — God’s Word
          <button
            onClick={() => handlePurge("tablets")}
            className="ml-2 text-sm text-red-600 hover:underline"
          >
            🔥 Purge All
          </button>
          <ul className="ml-6 list-disc">
            {tablets.map((t, i) => (
              <li key={i} className="flex items-center justify-between">
                {t}
                <button
                  onClick={() => handleRemove("tablets", i)}
                  className="text-red-500 ml-2 hover:underline"
                >
                  ❌ Remove
                </button>
              </li>
            ))}
          </ul>
        </li>

        <li>
          🍯 <strong>Manna</strong> — God’s Provision
          <button
            onClick={() => handlePurge("manna")}
            className="ml-2 text-sm text-red-600 hover:underline"
          >
            🔥 Purge All
          </button>
          <ul className="ml-6 list-disc">
            {manna.map((m, i) => (
              <li key={i} className="flex items-center justify-between">
                {m}
                <button
                  onClick={() => handleRemove("manna", i)}
                  className="text-red-500 ml-2 hover:underline"
                >
                  ❌ Remove
                </button>
              </li>
            ))}
          </ul>
        </li>

        <li>
          🌿 <strong>Rod</strong> — God’s Authority & Life
          <button
            onClick={() => handlePurge("rod")}
            className="ml-2 text-sm text-red-600 hover:underline"
          >
            🔥 Purge All
          </button>
          <ul className="ml-6 list-disc">
            {rod.map((r, i) => (
              <li key={i} className="flex items-center justify-between">
                {r}
                <button
                  onClick={() => handleRemove("rod", i)}
                  className="text-red-500 ml-2 hover:underline"
                >
                  ❌ Remove
                </button>
              </li>
            ))}
          </ul>
        </li>
      </ul>
    </div>
  );
}
