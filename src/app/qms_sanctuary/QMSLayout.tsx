"use client";

import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { Dialog } from "@headlessui/react";
import { ScrollProvider, useScrolls } from "@/context/ScrollContext";

/**
 * Sanctified QMS Layout (Spirit-led)
 * - Uses ScrollContext for all sealed scrolls
 * - Keeps Scroll Archive, Spirit Tags, and pagination
 * - Children pages only render their unique content
 */

function QMSLayoutContent({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { scrolls, addScroll, clearScrolls } = useScrolls();
  const [isOpen, setIsOpen] = useState(false);

  function handleConfirmSeal() {
    addScroll("New sealed entry — prayed and confirmed");
    setIsOpen(false);
    if (typeof window !== "undefined") alert("📜 Entry sealed unto the altar!");
  }

  if (!user) {
    return (
      <div className="text-center mt-20 text-gray-700">
        <p>🚪 You must login to enter the Sanctuary.</p>
        <a href="/login" className="text-purple-700 underline mt-4 inline-block">
          🔑 Return to Login
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Spirit-led Navigation / Tags */}
      <div className="mb-6 flex gap-3 flex-wrap">
        <span title="Order in the house of God." className="inline-block px-4 py-2 bg-blue-800 text-white rounded-xl hover:bg-gold hover:text-blue-900 transition">
          Governance
        </span>
        <span title="Teach them to observe all things." className="inline-block px-4 py-2 bg-blue-800 text-white rounded-xl hover:bg-gold hover:text-blue-900 transition">
          Training
        </span>
        <span title="Be diligent to present yourself approved." className="inline-block px-4 py-2 bg-blue-800 text-white rounded-xl hover:bg-gold hover:text-blue-900 transition">
          Competency
        </span>
      </div>

      {/* Scroll Archive */}
      <section className="p-6 bg-white rounded-2xl shadow-lg border-2 border-gold text-blue-900 mb-8">
        <h2 className="text-2xl font-semibold mb-4">Scroll Archive</h2>
        <p className="text-sm italic text-gray-600 mb-4" title="Write the vision, make it plain on tablets. — Habakkuk 2:2">
          Here lies the record of all sealed entries.
        </p>

        <ul className="list-disc ml-5 space-y-2">
          {scrolls.length === 0 ? (
            <li className="text-gray-500">No sealed entries yet.</li>
          ) : (
            scrolls.map(s => (
              <li key={s.id}>
                <span className="font-medium">{new Date(s.timestamp).toLocaleString()}</span> — {s.note}
              </li>
            ))
          )}
        </ul>

        <div className="flex gap-3 mt-6">
          <button onClick={() => setIsOpen(true)} className="px-4 py-2 bg-gold text-white rounded-xl">
            Seal New Entry
          </button>
          <button
            onClick={clearScrolls}
            className="px-4 py-2 bg-gray-200 rounded-xl"
          >
            Clear Seals
          </button>
        </div>
      </section>

      {/* Pagination / Heavenly Scrolls */}
      <div className="flex justify-center gap-3 mt-6">
        {["Scroll I", "Scroll II", "Scroll III"].map((p, i) => (
          <button key={i} className="px-4 py-2 rounded-xl bg-blue-900 text-white hover:bg-gold hover:text-blue-900 transition">
            {p}
          </button>
        ))}
      </div>

      {/* Children page content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="text-center text-gray-500 mt-10 text-sm space-y-2">
        <p>🕊️ Guided by ISO 17025 & ISO 9001 principles.</p>
        <p>💡 Safety, accuracy, and integrity are the pillars of the Sanctuary.</p>
        <p className="text-purple-700 font-semibold">✝️ Soli Deo Gloria — To God Alone Be The Glory</p>
      </footer>

      {/* Seal Confirmation Modal */}
      <Dialog open={isOpen} onClose={() => setIsOpen(false)} className="fixed inset-0 flex items-center justify-center">
        <Dialog.Panel className="bg-white p-6 rounded-2xl shadow-xl text-center w-96">
          <Dialog.Title className="text-xl font-bold text-blue-900">Do you confirm this sealing?</Dialog.Title>
          <p className="text-sm text-gray-600 mt-2 italic">“Let this be established in heaven and on earth.”</p>
          <div className="flex justify-center gap-4 mt-6">
            <button onClick={() => setIsOpen(false)} className="px-4 py-2 bg-gray-200 rounded-xl">Return</button>
            <button onClick={handleConfirmSeal} className="px-4 py-2 bg-gold text-white rounded-xl">Seal Entry</button>
          </div>
        </Dialog.Panel>
      </Dialog>
    </div>
  );
}

// Spirit-led: wrap layout in ScrollProvider
export default function QMSLayoutWrapper({ children }: { children: React.ReactNode }) {
  return <ScrollProvider><QMSLayoutContent>{children}</QMSLayoutContent></ScrollProvider>;
}
