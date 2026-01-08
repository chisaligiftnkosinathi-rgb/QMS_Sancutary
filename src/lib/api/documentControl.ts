// src/lib/api/documentControl.ts
import { db } from "@/lib/firebase";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { logGovernanceAction } from "./governanceSync"; // new import

const COLLECTION = "documents";

export async function createDocument(newDoc) {
  try {
    const docRef = await addDoc(collection(db, COLLECTION), newDoc);
    await logGovernanceAction("CREATE_DOCUMENT", newDoc, newDoc?.createdBy || "unknown");
    return { success: true, document: { id: docRef.id, ...newDoc } };
  } catch (err) {
    console.error("Error creating document:", err);
    return { success: false, error: err };
  }
}

export async function updateDocument(id, updatedDoc) {
  try {
    const ref = doc(db, COLLECTION, id);
    await updateDoc(ref, updatedDoc);
    await logGovernanceAction("UPDATE_DOCUMENT", updatedDoc, updatedDoc?.updatedBy || "unknown");
    return { success: true };
  } catch (err) {
    console.error("Error updating document:", err);
    return { success: false, error: err };
  }
}

export async function deleteDocument(id) {
  try {
    const ref = doc(db, COLLECTION, id);
    await deleteDoc(ref);
    await logGovernanceAction("DELETE_DOCUMENT", { id }, "system");
    return { success: true };
  } catch (err) {
    console.error("Error deleting document:", err);
    return { success: false, error: err };
  }
}
