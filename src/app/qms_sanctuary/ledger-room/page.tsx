"use client";

import { useEffect, useState } from "react";
import QMSLayout from "../QMSLayout";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Button } from "@/components/ui/button";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { db } from "@/lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";

type Scroll = {
  timestamp: any;
  note: string;
};

export default function LedgerRoomPage() {
  const [scrolls, setScrolls] = useState<Scroll[]>([]);

  // Spirit-led: Real-time Firestore listener
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "thirtyDaysScrolls"), (snapshot) => {
      const liveScrolls = snapshot.docs.map(doc => doc.data()) as Scroll[];
      setScrolls(liveScrolls);
    });

    return () => unsubscribe();
  }, []);

  // Aggregate daily seals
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

  // Spirit-led PDF export
  const generatePDF = () => {
    if (totalSeals === 0) {
      if (typeof window !== "undefined") alert("📜 No sealed entries to export yet.");
      return;
    }

    const doc = new jsPDF();
    doc.setFont("times", "bold");
    doc.setFontSize(20);
    doc.text("📜 Sanctuary Ledger Room", 105, 20, { align: "center" });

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

    doc.save(`Sanctuary_Ledger_${new Date().toISOString().split("T")[0]}.pdf`);
  };

  return (
    <QMSLayout>
      <motion.section
        className="space-y-10 p-6"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-blue-900">📊 Heavenly Ledger Room</h1>
          <p className="text-gray-600 italic">
            “And the books were opened... and another book was opened, which is the Book of Life.” — Revelation 20:12
          </p>
        </div>

        {/* Total seals & PDF export */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-gold text-blue-900 text-center">
          <h2 className="text-xl font-semibold mb-2">Total Consecrated Scrolls</h2>
          <p className="text-5xl font-bold text-gold">{totalSeals}</p>
          <p className="text-gray-600 mt-2 italic">Each one sealed with reverence and obedience.</p>
          <Button
            onClick={generatePDF}
            className="mt-4 px-6 py-3 bg-gold text-white rounded-xl hover:bg-blue-900 hover:text-gold transition"
          >
            📜 Export Sanctuary Ledger (PDF)
          </Button>
        </div>

        {/* Daily Sealing Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-gold">
          <h2 className="text-xl font-semibold text-blue-900 mb-4">📅 Sealing Activity Over Time</h2>
          {chartData.length === 0 ? (
            <p className="text-gray-500 italic">No recorded seals yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={350}>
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

        {/* Reflection */}
        <div className="text-center text-gray-700 italic">
          “Heaven rejoices over every sealed act of obedience.”
          <br />
          <span className="text-blue-900 font-semibold">Your faithfulness writes new lines in Heaven’s ledger.</span>
        </div>
      </motion.section>
    </QMSLayout>
  );
}
