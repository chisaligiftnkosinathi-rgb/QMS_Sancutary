// src/lib/api/governanceSync.ts
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const LOG_COLLECTION = "logs";

export async function logGovernanceAction(action: string, payload: object, actor?: string) {
  try {
    await addDoc(collection(db, LOG_COLLECTION), {
      action,
      payload,
      actor: actor || "system",
      timestamp: serverTimestamp(),
    });
    console.log("🕊️ Governance log recorded:", action);
  } catch (err) {
    console.error("❌ Failed to record governance action:", err);
  }
}
