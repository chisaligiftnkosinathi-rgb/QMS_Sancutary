// ────────────────────────────────────────────────
// 🌉 Firebase Gateway Connector — Heaven’s Bridge
// ────────────────────────────────────────────────

import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";

const serviceAccount = JSON.parse(
  fs.readFileSync("serviceAccountKey.json", "utf8")
);

const app = initializeApp({
  credential: cert(serviceAccount),
});

export const db = getFirestore(app);

console.log("🔥 Firebase Gateway established — ready for scroll transmission.");
