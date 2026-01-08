// src/lib/ceremonialLogs.ts
import { db, auth } from "@/lib/firebase";
import { collection, addDoc, doc, setDoc, serverTimestamp } from "firebase/firestore";

export type LogPayload = {
  day: number;
  section: string;
  declaration: string;
  stewardName: string;
};

export async function createCeremonialLog(payload: LogPayload) {
  if (!auth || !auth.currentUser) {
    throw new Error("No authenticated user. Please sign in first.");
  }

  const docId = `day_${payload.day}_${payload.section.replace(/\s+/g, "")}`;

  const docRef = doc(db, "ceremonialLogs", docId);

  await setDoc(docRef, {
    ...payload,
    sealed: true,
    userId: auth.currentUser.uid,
    timestamp: serverTimestamp(), // Spirit-led timestamp from Firestore
  });

  console.log(`🔥 Ceremonial log sealed: ${payload.section} for Day ${payload.day}`);

  return docRef.id;
}
