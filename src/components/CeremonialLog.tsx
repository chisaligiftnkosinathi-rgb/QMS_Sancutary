// src/components/CeremonialLog.tsx
"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, doc, setDoc, getDocs, query, orderBy } from "firebase/firestore";
import { motion } from "framer-motion";

interface SanctuaryLogEntry {
  day: number;
  section: string;
  declaration: string;
  stewardName: string;
  sealed: boolean;
  timestamp: string;
}

const SECTIONS = [
  { key: "Outer Court", scripture: "1 Cor 14:40", prompt: "Consecrate the Outer Court in Spirit and Truth." },
  { key: "Mantle", scripture: "Rom 13:14", prompt: "Wear the Mantle of Holiness and obedience." },
  { key: "Table of Showbread", scripture: "Ps 119:105", prompt: "Renew the Table of Showbread in reverence." },
  { key: "Altar of Incense", scripture: "Ps 141:2", prompt: "Offer incense and prayer to the Lord." },
  { key: "Fire", scripture: "Heb 12:29", prompt: "Consecrate the Holy of Holies by Spirit." },
  { key: "Ark of the Covenant", scripture: "Exodus 25:22", prompt: "Place the Ark and commune with Heaven." },
  { key: "Resources", scripture: "Ps 119:105", prompt: "Bless the Treasury of Resources in faith." },
];

const CeremonialLog = () => {
  const [stewardName, setStewardName] = useState("Gift Nkosinathi Chisali");
  const [entries, setEntries] = useState<SanctuaryLogEntry[]>([]);
  const [showScroll, setShowScroll] = useState(false);
  const [inputValues, setInputValues] = useState<{ [key: string]: string }>({});
  const today = 1;

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        const q = query(collection(db, "ceremonialLogs"), orderBy("timestamp"));
        const snapshot = await getDocs(q);
        const fetched: SanctuaryLogEntry[] = [];
        snapshot.forEach(doc => fetched.push(doc.data() as SanctuaryLogEntry));
        setEntries(fetched);

        const tempInputs: { [key: string]: string } = {};
        SECTIONS.forEach(section => {
          const found = fetched.find(e => e.day === today && e.section === section.key);
          if (!found) tempInputs[section.key] = "";
        });
        setInputValues(tempInputs);
      } catch (error) {
        console.error("🙏 Spirit-led fetch failed:", error);
      }
    };
    fetchEntries();
  }, []);

  const logCeremonialEntry = async (entry: SanctuaryLogEntry) => {
    try {
      await setDoc(
        doc(db, "ceremonialLogs", `day_${entry.day}_${entry.section.replace(/\s+/g, "")}`),
        entry
      );
      console.log(`🔥 ${entry.section} logged in Spirit!`);
    } catch (error) {
      console.error("🚫 Spirit-led logging failed:", error);
    }
  };

  const sealSection = async (sectionKey: string, declaration: string) => {
    const newEntry: SanctuaryLogEntry = {
      day: today,
      section: sectionKey,
      declaration,
      stewardName,
      sealed: true,
      timestamp: new Date().toISOString(),
    };

    setEntries(prev => [...prev, newEntry]);
    await logCeremonialEntry(newEntry);
    localStorage.setItem(`ceremonial_log_day_${today}_${sectionKey}`, JSON.stringify(newEntry));
    setInputValues(prev => ({ ...prev, [sectionKey]: "" }));
  };

  return (
    <div className="sanctuary-section bg-gradient-to-t from-purple-50 to-purple-100">
      <h2 className="sanctuary-heading text-purple-800 mb-6">
        Day {today} – Gate of Obedience
      </h2>

      <div className="mb-6 flex flex-col md:flex-row md:items-center md:space-x-4">
        <label className="font-semibold">Steward Name:</label>
        <input
          type="text"
          value={stewardName}
          onChange={(e) => setStewardName(e.target.value)}
          className="border rounded px-3 py-2 w-full md:w-1/2"
        />
      </div>

      <div className="sanctuary-grid">
        {SECTIONS.map(section => {
          const sealedEntry = entries.find(e => e.day === today && e.section === section.key);
          return (
            <motion.div
              key={section.key}
              className="p-4 bg-white rounded-2xl shadow-md"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h3 className="font-semibold text-lg">{section.key}</h3>
              <p className="text-gray-600 text-sm mb-2">
                {section.prompt} — Scripture: {section.scripture}
              </p>

              {!sealedEntry && (
                <>
                  <textarea
                    rows={3}
                    placeholder="Type your declaration here..."
                    className="w-full border rounded p-2 mb-2"
                    value={inputValues[section.key] || ""}
                    onChange={(e) =>
                      setInputValues(prev => ({ ...prev, [section.key]: e.target.value }))
                    }
                  />
                  <button
                    onClick={() => sealSection(section.key, inputValues[section.key] || section.prompt)}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
                  >
                    Seal {section.key} 🔥
                  </button>
                </>
              )}

              {sealedEntry && (
                <p className="mt-2 text-green-700 text-sm">
                  🔥 {section.key} sealed. Heaven bears witness.<br/>
                  ⏳ {new Date(sealedEntry.timestamp).toLocaleString()}
                </p>
              )}
            </motion.div>
          );
        })}
      </div>

      <button
        onClick={() => setShowScroll(true)}
        className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
      >
        View Past Declarations
      </button>

      {showScroll && (
        <div className="mt-6 sanctuary-grid">
          {entries
            .sort((a, b) => a.day - b.day)
            .map((entry, idx) => (
              <motion.div
                key={idx}
                className="p-4 bg-yellow-50 rounded-lg shadow"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <strong>Day {entry.day} — {entry.section}</strong>
                <br/>
                Steward: {entry.stewardName}
                <br/>
                Declaration: {entry.declaration}
                <br/>
                Sealed: {entry.sealed ? "✅" : "❌"}
                <br/>
                Timestamp: {new Date(entry.timestamp).toLocaleString()}
              </motion.div>
            ))}
        </div>
      )}
    </div>
  );
};

export default CeremonialLog;
