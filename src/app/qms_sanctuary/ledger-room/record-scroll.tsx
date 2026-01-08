"use client";

import { useState } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useScrolls } from "@/context/ScrollContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import jsPDF from "jspdf";
import "jspdf-autotable";

export default function RecordScroll() {
  const { scrolls } = useScrolls();
  const { user } = useAuth();
  const [newNote, setNewNote] = useState("");

  // Spirit-led: Add new scroll to Firestore
  const addScroll = async (note: string) => {
    if (!user) {
      alert("⚠️ You must be authenticated to record a scroll.");
      return;
    }

    if (!note.trim()) {
      alert("⚠️ Please enter a note before recording.");
      return;
    }

    try {
      await addDoc(collection(db, "thirtyDaysScrolls"), {
        note,
        timestamp: serverTimestamp(),
        sanctified: true,
        createdBy: user.uid,
      });
      setNewNote("");
      alert("🕊️ Scroll successfully recorded and sanctified!");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to record scroll. Check your permissions.");
    }
  };

  // Spirit-led: PDF export
  const exportPDF = () => {
    if (scrolls.length === 0) {
      if (typeof window !== "undefined") alert("📜 No sealed entries to export yet.");
      return;
    }

    const doc = new jsPDF();

    // Title & Header
    doc.setFont("times", "bold");
    doc.setFontSize(20);
    doc.text("📜 Sanctuary Record Scroll", 105, 20, { align: "center" });

    doc.setFont("times", "italic");
    doc.setFontSize(12);
    doc.text("“Write the vision and make it plain on tablets.” — Habakkuk 2:2", 105, 30, { align: "center" });

    doc.setFont("times", "normal");
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 40);

    // Table of scrolls
    const tableData = scrolls.map(s => [new Date(s.timestamp).toLocaleString(), s.note]);

    (doc as any).autoTable({
      head: [["Timestamp", "Scroll Note"]],
      body: tableData,
      startY: 50,
      styles: { font: "times", fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [204, 153, 0], textColor: 255 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
    });

    // Footer / Blessing
    const finalY = (doc as any).autoTable.previous?.finalY || 60;
    doc.setFontSize(11);
    doc.setTextColor(40, 40, 80);
    doc.text(
      "🕊️ “Soli Deo Gloria — To God Alone Be The Glory.”",
      105,
      finalY + 20,
      { align: "center" }
    );

    // Save file
    const filename = `Sanctuary_Record_Scroll_${new Date().toISOString().split("T")[0]}.pdf`;
    doc.save(filename);
  };

  return (
    <div className="max-w-3xl mx-auto mt-8 space-y-6">
      {/* Record new scroll */}
      <div className="space-y-2">
        <textarea
          className="w-full border rounded px-3 py-2"
          placeholder="Write your scroll note here..."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
        />
        <Button
          onClick={() => addScroll(newNote)}
          className="px-6 py-3 bg-blue-900 text-white rounded-xl hover:bg-gold transition"
        >
          ✍️ Record Scroll
        </Button>
      </div>

      {/* PDF export */}
      <div className="text-center mt-4">
        <Button
          onClick={exportPDF}
          className="px-6 py-3 bg-gold text-white rounded-xl hover:bg-yellow-600 transition"
        >
          📜 Export Sanctuary Scroll (PDF)
        </Button>
        <p className="text-gray-600 italic mt-3">
          “Let it be written and sealed with the King’s signet.” — Esther 8:8
        </p>
        {scrolls.length === 0 && (
          <p className="text-red-600 italic mt-2">
            ⚠️ There are currently no sealed entries to export.
          </p>
        )}
      </div>
    </div>
  );
}
