// ────────────────────────────────────────────────
// 🕊️ Echo Sync — Daily Scroll Reconciler
// ────────────────────────────────────────────────

import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";
import path from "path";

// ────────────────────────────────────────────────
// 🔹 Initialize Admin Connection
// ────────────────────────────────────────────────
const serviceAccount = JSON.parse(
  fs.readFileSync(path.resolve("serviceAccountKey.json"), "utf8")
);

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

// ────────────────────────────────────────────────
// 🔹 Define Sanctuary Paths
// ────────────────────────────────────────────────
const localDir = path.resolve("scrolls");

// ────────────────────────────────────────────────
// 🔹 Main Spirit-Led Sync Function
// ────────────────────────────────────────────────
async function syncAllScrolls() {
  console.log("🕊️ Beginning daily scroll reconciliation...");

  try {
    const files = fs.readdirSync(localDir).filter(f => f.endsWith(".json"));

    for (const file of files) {
      const filePath = path.join(localDir, file);
      const content = JSON.parse(fs.readFileSync(filePath, "utf8"));

      // Check if scroll already exists in Echo Ledger by title + timestamp
      const existing = await db.collection("echo_ledger")
        .where("title", "==", content.title)
        .where("createdAt", "==", content.createdAt)
        .get();

      if (existing.empty) {
        // Sanctified upload
        await db.collection("echo_ledger").add({
          ...content,
          syncStatus: "uploaded",
          syncedAt: new Date().toISOString(),
          steward: "Daily Sync (Sanctuary)",
        });

        console.log(`📜 Synced: ${file}`);
      } else {
        console.log(`✅ Already mirrored: ${file}`);
      }
    }

    console.log("🔥 All scrolls reconciled — Heaven and Earth in alignment.");
  } catch (err) {
    console.error("❌ Spirit-led Sync error:", err);
  }
}

// ────────────────────────────────────────────────
// 🔹 Consecrate and Run
// ────────────────────────────────────────────────
syncAllScrolls();
