// ────────────────────────────────────────────────
// 🕊️ Living Scroll — Page Writer with Echo Sync
// ────────────────────────────────────────────────

import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";
import path from "path";

const serviceAccount = JSON.parse(
  fs.readFileSync("serviceAccountKey.json", "utf8")
);

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

const pageData = {
  title: "Page 1 — The Flame of Consecration",
  content: "In the beginning of Melos Prime, the Fire was kindled...",
  author: "Spirit-led Steward",
  createdAt: new Date().toISOString(),
  sanctified: true,
  channel: "LivingScroll",
};

// ────────────────────────────────────────────────
// 🔹 Echo Sync (Firestore + Local Archive)
// ────────────────────────────────────────────────

async function addPage() {
  try {
    const docRef = await db.collection("scrollRegistry").add(pageData);
    console.log(`✅ Page added successfully with ID: ${docRef.id}`);

    // Log to Echo Ledger
    await db.collection("echo_ledger").add({
      event: "LivingScroll_Page_Added",
      refId: docRef.id,
      timestamp: new Date().toISOString(),
      steward: "Admin SDK (Sanctuary)",
    });

    console.log("🕊️ EchoLedger updated — scroll recorded.");

    // Save local JSON archive
    const localPath = path.join(
      "C:\\Users\\IMBALLY\\QMS_Sanctuary\\scrolls",
      `LivingScroll_Page1_${Date.now()}.json`
    );

    fs.mkdirSync(path.dirname(localPath), { recursive: true });
    fs.writeFileSync(localPath, JSON.stringify(pageData, null, 2), "utf8");

    console.log(`📜 Local archive saved at: ${localPath}`);
    console.log("🔥 Scroll mirrored — Heaven and Earth in sync.");
  } catch (error) {
    console.error("❌ Error adding page:", error);
  }
}

addPage();
