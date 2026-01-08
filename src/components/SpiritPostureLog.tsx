// src/components/SpiritPostureLog.tsx
"use client";

import { useState } from "react";
import { savePostureLogToBackend } from "@/lib/ceremonialLogs";

export default function SpiritPostureLog({ vesselName }: { vesselName: string }) {
  const [log, setLog] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    try {
      // Save locally first
      localStorage.setItem("todayPostureLog", log);

      // Wait for Spirit confirmation (manual confirmation)
      if (!window.confirm("🙏 Have you prayed and confirmed this log by the Spirit?")) {
        alert("🙏 Wait for Spirit confirmation before consecrating.");
        return;
      }

      // Save to backend
      await savePostureLogToBackend(log, vesselName);
      setSaved(true);
      alert("✅ Posture log consecrated to backend and Spirit-approved.");
    } catch (err) {
      console.error(err);
      setError("🚫 Failed to save. Seek Spirit guidance and retry.");
    }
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
      {error && <p className="text-red-600">{error}</p>}
      <button
        onClick={handleSave}
        className="bg-purple-600 text-white p-2 rounded hover:bg-purple-700"
      >
        {saved ? "Saved ✅" : "Save & Consecrate"}
      </button>
    </div>
  );
}
