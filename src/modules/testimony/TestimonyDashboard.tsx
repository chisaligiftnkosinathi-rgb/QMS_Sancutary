"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface Testimony {
  id: string;
  author: string;
  message: string;
  timestamp: string;
}

export default function TestimonyDashboard() {
  const [scrolls, setScrolls] = useState<Testimony[]>([]);

  useEffect(() => {
    async function fetchScrolls() {
      try {
        const snapshot = await getDocs(collection(db, "testimonies"));
        const testimonies: Testimony[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            author: data.author ?? "Anonymous Witness",
            message: data.message ?? "No message recorded",
            timestamp: data.timestamp
              ? formatTimestamp(data.timestamp)
              : "No time recorded",
          };
        });
        setScrolls(testimonies);
      } catch (error) {
        console.error("🔥 Error fetching scrolls of testimony:", error);
      }
    }
    fetchScrolls();
  }, []);

  return (
    <section className="space-y-6 p-4 bg-[#fdfaf6] rounded-lg shadow-md">
      <h2 className="text-3xl font-cinzel text-center text-[#6b4f3b]">
        📜 Scroll of Testimonies
      </h2>
      <p className="text-center text-gray-600 max-w-xl mx-auto">
        These are the flames of remembrance. Each scroll is a witness to the goodness of Jesus Christ. May every word glorify Him.
      </p>
      <ul className="space-y-3">
        {scrolls.length > 0 ? (
          scrolls.map((t) => (
            <li key={t.id} className="p-3 rounded bg-white border border-gray-200 shadow-sm">
              <strong className="text-[#4b3f2f]">{t.author}</strong>:{" "}
              <span className="text-gray-800">{t.message}</span>{" "}
              <em className="text-sm text-gray-500 block mt-1">🕒 {t.timestamp}</em>
            </li>
          ))
        ) : (
          <p className="text-gray-500 text-center italic">
            No testimonies have been recorded yet. The altar awaits.
          </p>
        )}
      </ul>
    </section>
  );
}

function formatTimestamp(ts: Timestamp | string): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toLocaleString();
  }
  if (typeof ts === "string") {
    return new Date(ts).toLocaleString();
  }
  return "Invalid date";
}
