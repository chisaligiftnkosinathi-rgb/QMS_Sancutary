"use client";

import QMSLayoutWrapper from "../QMSLayout"; // Includes ScrollProvider
import { useScrolls } from "@/context/ScrollContext";
import { useState } from "react";
import { Dialog } from "@headlessui/react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Button } from "@/components/ui/button";

export default function ScrollRoomPage() {
  return (
    <QMSLayoutWrapper>
      <ScrollRoomContent />
    </QMSLayoutWrapper>
  );
}

function ScrollRoomContent() {
  const { scrolls, addScroll, clearScrolls } = useScrolls();
  const [isOpen, setIsOpen] = useState(false);

  const handleConfirmSeal = () => {
    addScroll("New sealed entry — prayed and confirmed");
    setIsOpen(false);
    if (typeof window !== "undefined") alert("📜 Entry sealed unto the altar!");
  };

  // Spirit-led: Aggregate daily sealing data
  const dailyData = scrolls.reduce((acc: Record<string, number>, s) => {
    const date = new Date(s.timestamp).toLocaleDateString();
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.keys(dailyData).map(date => ({
    date,
    seals: dailyData[date],
  }));

  const totalSeals = scrolls.length;

  // Spirit-led: Generate PDF of scrolls
  const exportPDF = () => {
    if (totalSeals === 0) {
      if (typeof window !== "undefined") alert("📜 No sealed entries to export yet.");
      return;
    }

    const doc = new jsPDF();
    doc.setFont("times", "bold");
    doc.setFontSize(20);
    doc.text("📜 Sanctuary Scroll Room Ledger", 105, 20, { align: "center" });

    doc.setFont("times", "italic");
    doc.setFontSize(12);
    doc.text("“Write the vision and make it plain on tablets.” — Habakkuk 2:2", 105, 30, { align: "center" });

    doc.setFont("times", "normal");
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 40);

    const tableData = scrolls.map(s => [new Date(s.timestamp).toLocaleString(), s.note]);

    (doc as any).autoTable({
      head: [["Timestamp", "Scroll Note"]],
      body: tableData,
      startY: 50,
      styles: { font: "times", fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [204, 153, 0], textColor: 255 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
    });

    const finalY = (doc as any).autoTable.previous?.finalY || 60;
    doc.setFontSize(11);
    doc.setTextColor(40, 40, 80);
    doc.text("🕊️ Soli Deo Gloria — To God Alone Be The Glory.", 105, finalY + 20, { align: "center" });

    doc.save(`Sanctuary_ScrollRoom_Ledger_${new Date().toISOString().split("T")[0]}.pdf`);
  };

  return (
    <motion.section
      className="space-y-10 p-6"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
    >
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-blue-900">📜 Scroll Room</h1>
        <p className="text-gray-600 italic">
          Welcome to the inner chamber — witness all consecrated scrolls.
        </p>
      </div>

      {/* Total seals & PDF export */}
      <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-gold text-blue-900 text-center">
        <h2 className="text-xl font-semibold mb-2">Total Sealed Entries</h2>
        <p className="text-5xl font-bold text-gold">{totalSeals}</p>
        <p className="text-gray-600 mt-2 italic">Each one sealed with reverence and obedience.</p>
        <Button
          onClick={exportPDF}
          className="mt-4 px-6 py-3 bg-gold text-white rounded-xl hover:bg-blue-900 hover:text-gold transition"
        >
          📜 Export Scroll Ledger (PDF)
        </Button>
      </div>

      {/* Daily Sealing Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-gold">
        <h2 className="text-xl font-semibold text-blue-900 mb-4">📅 Sealing Activity Over Time</h2>
        {chartData.length === 0 ? (
          <p className="text-gray-500 italic">No recorded seals yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="seals" fill="#003366" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Seal New Entry Button */}
      <div className="text-center">
        <button
          onClick={() => setIsOpen(true)}
          className="px-4 py-2 bg-gold text-white rounded-xl hover:bg-blue-900 hover:text-gold transition"
        >
          Seal New Entry
        </button>
      </div>

      {/* Scroll Archive */}
      <ScrollArchiveList scrolls={scrolls} clearScrolls={clearScrolls} />

      {/* Seal Confirmation Modal */}
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        className="fixed inset-0 flex items-center justify-center"
      >
        <Dialog.Panel className="bg-white p-6 rounded-2xl shadow-xl text-center w-96">
          <Dialog.Title className="text-xl font-bold text-blue-900">
            Do you confirm this sealing?
          </Dialog.Title>
          <p className="text-sm text-gray-600 mt-2 italic">“Let this be established in heaven and on earth.”</p>
          <div className="flex justify-center gap-4 mt-6">
            <button
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 bg-gray-200 rounded-xl"
            >
              Return
            </button>
            <button
              onClick={handleConfirmSeal}
              className="px-4 py-2 bg-gold text-white rounded-xl"
            >
              Seal Entry
            </button>
          </div>
        </Dialog.Panel>
      </Dialog>
    </motion.section>
  );
}

function ScrollArchiveList({
  scrolls,
  clearScrolls,
}: {
  scrolls: { id: number; timestamp: string; note: string }[];
  clearScrolls: () => void;
}) {
  return (
    <div>
      <ul className="list-disc ml-5 space-y-2 bg-white p-6 rounded-2xl shadow-lg border-2 border-gold text-blue-900">
        {scrolls.length === 0 ? (
          <li className="text-gray-500">No sealed entries yet.</li>
        ) : (
          scrolls.map((s) => (
            <li key={s.id}>
              <span className="font-medium">{new Date(s.timestamp).toLocaleString()}</span> — {s.note}
            </li>
          ))
        )}
      </ul>

      {scrolls.length > 0 && (
        <div className="text-center mt-4">
          <button
            onClick={clearScrolls}
            className="px-4 py-2 bg-gray-200 rounded-xl hover:bg-red-600 hover:text-white transition"
          >
            Clear All Seals
          </button>
        </div>
      )}
    </div>
  );
}
