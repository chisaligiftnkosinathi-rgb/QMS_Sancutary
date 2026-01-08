// src/app/api/scrolls/generate/route.ts

import { NextResponse } from "next/server";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import path from "path";
import fs from "fs";

export async function POST() {
  try {
    const logsCol = collection(db, "ceremonialLogs");
    const q = query(logsCol, orderBy("timestamp"));
    const snapshot = await getDocs(q);

    const entries = snapshot.docs
      .map(doc => doc.data())
      .filter(entry => entry.sealed);

    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const page = pdfDoc.addPage([600, 800]);
    let y = 750;

    page.drawText("🔥 Spirit-led Complete Scroll — Gate of Watchfulness", {
      x: 50,
      y,
      size: 20,
      font,
      color: rgb(1, 0.84, 0),
    });

    y -= 30;
    page.drawText("“Not by might, nor by power, but by My Spirit.” — Zechariah 4:6", {
      x: 50,
      y,
      size: 12,
      font,
      color: rgb(0, 0, 1),
    });

    y -= 40;

    for (const entry of entries) {
      const lines = [
        `Day ${entry.day} — ${entry.section}`,
        `Steward: ${entry.stewardName}`,
        `Declaration: ${entry.declaration}`,
        `Timestamp: ${new Date(entry.timestamp).toLocaleString()}`,
        "",
      ];

      for (const line of lines) {
        page.drawText(line, {
          x: 50,
          y,
          size: 12,
          font,
          color: rgb(0.7, 0.7, 1),
        });
        y -= 18;

        if (y < 100) {
          y = 750;
          pdfDoc.addPage([600, 800]);
        }
      }
    }

    const pdfBytes = await pdfDoc.save();
    const outputPath = path.join(process.cwd(), "public", "Spirit_Complete_Scroll.pdf");
    fs.writeFileSync(outputPath, pdfBytes);

    console.log("📖 Spirit-led Complete Scroll generated:", outputPath);
    return NextResponse.json({ status: "success", path: "/Spirit_Complete_Scroll.pdf" });
  } catch (error) {
    console.error("🔥 Error generating scroll:", error);
    return NextResponse.json({ status: "error", message: error.message }, { status: 500 });
  }
}
