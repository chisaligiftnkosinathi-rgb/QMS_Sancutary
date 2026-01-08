// src/lib/spiritReflectionPDF.ts
import fs from "fs";
import path from "path";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

// Spirit-led reflection data
const reflectionData = {
  title: "Spirit-Led Reflection – Gate of Watchfulness",
  scripture: "Not by might, nor by power, but by My Spirit. — Zechariah 4:6",
  sections: [
    {
      header: "Heart over Task",
      content: "The Lord is more concerned with your heart posture than the completion of any project. Obedience, patience, and reverence are the true outputs He desires."
    },
    {
      header: "Faith over Sight",
      content: "Move not by might, logic, or urgency, but by the guidance of His Spirit. Trust His timing; even delays or changes are divine lessons."
    },
    {
      header: "Yielding and Surrender",
      content: "You are clay; He is the Potter. Every decision, action, or scroll is secondary to yielding to Him."
    },
    {
      header: "Discipline and Refinement",
      content: "Through exercises, the Lord disciplines your heart: patience, order, reflection, and attentiveness."
    },
    {
      header: "Tools vs Heart",
      content: "PDFs, logs, and scrolls are tools—mirrors of your faithfulness, not ends in themselves. Spirit focuses on alignment of heart and Spirit."
    },
    {
      header: "Spirit-Led Actions",
      content: "Pause before acting; wait for confirmation. Document reflections. Maintain reverence, order, and consistency."
    },
    {
      header: "Thanksgiving and Rest",
      content: "Give thanks for guidance received. Rest is part of the Spirit-led process; do not strive unnecessarily."
    }
  ]
};

export async function generateSpiritReflectionPDF() {
  const pdfDoc = await PDFDocument.create();
  const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const page = pdfDoc.addPage([600, 800]);
  let yPosition = 750;

  // Header
  page.drawText(reflectionData.title, {
    x: 50,
    y: yPosition,
    size: 20,
    font: timesRomanFont,
    color: rgb(1, 0.84, 0), // gold
  });

  yPosition -= 40;
  page.drawText(reflectionData.scripture, {
    x: 50,
    y: yPosition,
    size: 12,
    font: timesRomanFont,
    color: rgb(0, 0, 1), // sapphire
  });

  yPosition -= 30;

  // Sections
  reflectionData.sections.forEach(section => {
    page.drawText(section.header, {
      x: 50,
      y: yPosition,
      size: 16,
      font: timesRomanFont,
      color: rgb(1, 0.84, 0)
    });
    yPosition -= 20;

    const lines = section.content.split("\n");
    lines.forEach(line => {
      page.drawText(line, {
        x: 60,
        y: yPosition,
        size: 12,
        font: timesRomanFont,
        color: rgb(0.7, 0.7, 1)
      });
      yPosition -= 18;
    });

    yPosition -= 20;
  });

  // Save PDF
  const outputPath = path.join(__dirname, "Spirit_Reflection_Gate_of_Watchfulness.pdf");
  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(outputPath, pdfBytes);
  console.log("🙏 Spirit-led PDF generated and consecrated:", outputPath);
}
