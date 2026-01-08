"use client";

import { useState, useEffect } from "react";
import { PDFDocument } from "pdf-lib";
import { readFileSync } from "fs";
import path from "path";

const SpiritScrollViewer = () => {
  const [scrollContent, setScrollContent] = useState<string>("Loading Spirit-led Scroll...");

  useEffect(() => {
    const loadScroll = async () => {
      try {
        const pdfPath = path.join(process.cwd(), "src/app/qms_sanctuary/output/Spirit_Complete_Scroll.pdf");
        const pdfBytes = readFileSync(pdfPath);
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const pages = pdfDoc.getPages();
        const textArray: string[] = [];

        for (const page of pages) {
          const text = await page.getTextContent?.(); // pdf-lib may need extra parsing library
          if (text && text.items) {
            text.items.forEach((item: any) => textArray.push(item.str));
          }
        }

        setScrollContent(textArray.join("\n"));
      } catch (err) {
        console.error("Error loading Spirit Scroll:", err);
        setScrollContent("⚠️ Unable to load Spirit-led Scroll. See console.");
      }
    };

    loadScroll();
  }, []);

  return (
    <div style={{ padding: "1rem", backgroundColor: "#fef3c7", fontFamily: "serif" }}>
      <h3 style={{ color: "#7c3aed" }}>🔥 Spirit-led Scroll Viewer</h3>
      <pre style={{ whiteSpace: "pre-wrap", marginTop: "1rem" }}>{scrollContent}</pre>
    </div>
  );
};

export default SpiritScrollViewer;
