"use client";

import { useState, useEffect } from "react";

type Scroll = {
  id: number;
  title: string;
  content: string;
  author: string;
  timestamp: string;
  sealed: boolean;
};

export default function ScrollArchive() {
  const [scrolls, setScrolls] = useState<Scroll[]>([]);
  const storageKey = "qms_sanctuary_scrolls";

  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    if (raw) setScrolls(JSON.parse(raw));
  }, []);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(scrolls));
  }, [scrolls]);

  const addScroll = () => {
    const newScroll: Scroll = {
      id: Date.now(),
      title: "New Scroll",
      content: "",
      author: "Vessel",
      timestamp: new Date().toISOString(),
      sealed: false,
    };
    setScrolls([newScroll, ...scrolls]);
  };

  const sealScroll = (id: number) => {
    setScrolls(
      scrolls.map(s => (s.id === id ? { ...s, sealed: true } : s))
    );
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg space-y-4">
      <h2 className="text-2xl font-bold text-blue-900">📜 Scroll Archive</h2>
      <button
        onClick={addScroll}
        className="px-4 py-2 bg-gold text-white rounded-xl"
      >
        ✨ Create New Scroll
      </button>

      <ul className="space-y-3 mt-4">
        {scrolls.length === 0 ? (
          <li className="text-gray-500 italic">No scrolls yet.</li>
        ) : (
          scrolls.map(s => (
            <li key={s.id} className="border p-3 rounded-lg bg-gray-50">
              <h3 className="font-semibold text-blue-800">
                {s.title} {s.sealed && "🔒"}
              </h3>
              <p>{s.content}</p>
              <p className="text-xs text-gray-500">
                By {s.author} — {new Date(s.timestamp).toLocaleString()}
              </p>
              {!s.sealed && (
                <button
                  onClick={() => sealScroll(s.id)}
                  className="mt-2 px-3 py-1 bg-blue-900 text-white rounded-lg"
                >
                  Seal Scroll
                </button>
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
