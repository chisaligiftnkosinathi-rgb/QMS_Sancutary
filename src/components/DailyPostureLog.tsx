// src/components/DailyPostureLog.tsx
"use client";

import { useState } from "react";

export default function DailyPostureLog() {
  const [log, setLog] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem("todayPostureLog", log);
    setSaved(true);
  };

  return (
    <div className="p-6 bg-white rounded shadow space-y-4">
      <h2 className="text-xl font-bold text-purple-700">🙏 Spirit-Led Daily Posture Log</h2>
      <textarea
        value={log}
        onChange={(e) => setLog(e.target.value)}
        placeholder="Write your reflections, prayers, and Spirit-led guidance..."
        className="w-full h-40 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
      />
      <button
        onClick={handleSave}
        className="bg-purple-600 text-white p-2 rounded hover:bg-purple-700"
      >
        {saved ? "Saved ✅" : "Save Posture Log"}
      </button>
    </div>
  );
}
