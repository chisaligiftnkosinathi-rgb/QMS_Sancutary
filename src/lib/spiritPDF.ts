// src/lib/spiritPDF.ts
import fs from "fs";
import path from "path";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

export type SanctuaryLogEntry = {
  day: number;
  section: string;
  declaration: string;
  stewardName: string;
  sealed: boolean;
  timestamp: string;
};

export async function generateCompleteSpiritPDF(today?: number) {
  // Spirit-led: Fetch all sealed entries
  const logsCol = collection(db, "ceremonialLogs");
  const q = query(logsCol, orderBy("timestamp"));
  const snapshot = await getDocs(q);

  const entries: SanctuaryLogEntry[] = [];
  snapshot.forEach(doc => {
    const data = doc.data() as SanctuaryLogEntry;
    if (data.sealed) entries.push(data);
  });

  // Spirit-led: create PDF
  const pdfDoc = await PDFDocument.create();
  const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);

  const page = pdfDoc.addPage([600, 800]);
  let yPosition = 750;

  // Header
  page.drawText("Spirit-led Complete Scroll - Gate of Watchfulness", {
    x: 50,
    y: yPosition,
    size: 20,
    font: timesRomanFont,
    color: rgb(1, 0.84, 0), // Gold
  });

  yPosition -= 30;
  page.drawText("Not by might, nor by power, but by My Spirit. — Zechariah 4:6", {
    x: 50,
    y: yPosition,
    size: 12,
    font: timesRomanFont,
    color: rgb(0, 0, 1), // Sapphire
  });

  yPosition -= 40;

  // Spirit-led: Draw each entry
  entries.forEach(entry => {
    const text = `Day ${entry.day} — ${entry.section}\nSteward: ${entry.stewardName}\nDeclaration: ${entry.declaration}\nTimestamp: ${new Date(entry.timestamp).toLocaleString()}\n\n`;
    const lines = text.split("\n");

    lines.forEach(line => {
      page.drawText(line, {
        x: 50,
        y: yPosition,
        size: 12,
        font: timesRomanFont,
        color: rgb(0.7, 0.7, 1),
      });
      yPosition -= 18;
      if (yPosition < 100) {
        yPosition = 750;
        pdfDoc.addPage([600, 800]);
      }
    });
  });

  // Save PDF Spirit-led
  const outputPath = path.join(__dirname, "../app/qms_sanctuary/output/Spirit_Complete_Scroll.pdf");
  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(outputPath, pdfBytes);

  console.log("📖 Spirit-led Complete Scroll generated:", outputPath);
}
