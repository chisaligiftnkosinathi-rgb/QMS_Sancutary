"use client";

import { useEffect, useState } from "react";
import HaloIndicator from "@/components/HaloIndicator";
import { addScroll } from "@/context/ScrollContext";
import { db, storage } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  getDoc,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

type DocumentVersion = {
  id: string;
  fileName: string;
  fileUrl: string;
  uploadedAt: string;
};

type Document = {
  id: string;
  name: string;
  type: string;
  version: string;
  status: "Pending" | "Reviewed" | "Approved" | "Archived";
  lastUpdated: string;
  expiry: string;
  versions?: DocumentVersion[];
};

export default function DocumentControlPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [filter, setFilter] = useState<{ status?: string; type?: string; search?: string }>({});
  const today = new Date().toISOString().slice(0, 10);

  // Spirit-led Firestore stream
  useEffect(() => {
    const q = query(collection(db, "documents"), orderBy("lastUpdated", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Document));
      setDocuments(docs);
    });
    return () => unsubscribe();
  }, []);

  const isExpiringSoon = (expiry: string) =>
    new Date(expiry) <= new Date(new Date().setDate(new Date().getDate() + 30));

  const addDocument = async () => {
    const newDoc: Omit<Document, "id"> = {
      name: "",
      type: "SOP",
      version: "V1",
      status: "Pending",
      lastUpdated: today,
      expiry: new Date(new Date().setFullYear(new Date().getFullYear() + 1))
        .toISOString()
        .slice(0, 10),
      versions: [],
    };
    try {
      const docRef = await addDoc(collection(db, "documents"), newDoc);
      addScroll(`Create — Document "${docRef.id}" created`);
    } catch (err) {
      console.error("Failed to add document:", err);
      addScroll(`Error — Failed to add document: ${err}`);
    }
  };

  const updateDocumentAndSync = async (docItem: Document) => {
    try {
      const docRef = doc(db, "documents", docItem.id);
      await updateDoc(docRef, docItem);
      addScroll(`Update — Document "${docItem.name}" updated`);
    } catch (err) {
      console.error("Failed to update document:", err);
      addScroll(`Error — Failed to update document "${docItem.name}": ${err}`);
    }
  };

  const removeDocumentAndSync = async (id: string) => {
    try {
      const docRef = doc(db, "documents", id);
      await deleteDoc(docRef);
      addScroll(`Archive — Document "${id}" archived`);
    } catch (err) {
      console.error("Failed to remove document:", err);
      addScroll(`Error — Failed to archive document "${id}": ${err}`);
    }
  };

  const approveDocument = async (docItem: Document) => {
    if (docItem.status !== "Approved") {
      const updatedDoc = { ...docItem, status: "Approved" };
      await updateDocumentAndSync(updatedDoc);
      alert(`🙏 Document "${docItem.name}" approved and glorifies the Lord.`);
    }
  };

  const uploadVersionedFile = async (docId: string, file: File) => {
    try {
      const storageRef = ref(storage, `documents/${docId}/${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);

      const docRef = doc(db, "documents", docId);
      const docSnapshot = await getDoc(docRef);
      const currentData = (docSnapshot.data() as Document) || {};

      const newVersion: DocumentVersion = {
        id: crypto.randomUUID(),
        fileName: file.name,
        fileUrl: url,
        uploadedAt: new Date().toISOString(),
      };

      const updatedVersions = currentData.versions ? [...currentData.versions, newVersion] : [newVersion];
      await updateDoc(docRef, { versions: updatedVersions, lastUpdated: new Date().toISOString() });
      addScroll(`Upload — New version "${file.name}" uploaded for Document "${docId}"`);
    } catch (err) {
      console.error("Upload failed:", err);
      addScroll(`Error — Failed to upload versioned file for Document "${docId}": ${err}`);
    }
  };

  const isDocumentValid = (doc: Document) => doc.name && doc.type;

  const exportToCSV = (docs: Document[]) => {
    const csv = [
      ["ID", "Name", "Type", "Version", "Status", "Last Updated", "Expiry", "Versions"],
      ...docs.map((d) => [
        d.id,
        d.name,
        d.type,
        d.version,
        d.status,
        d.lastUpdated,
        d.expiry,
        d.versions ? d.versions.map((v) => `${v.fileName}(${v.uploadedAt})`).join("; ") : "",
      ]),
      [`Exported reverently on ${new Date().toLocaleString()} — Soli Deo Gloria`],
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "documents.csv";
    link.click();
    URL.revokeObjectURL(url);
    addScroll(`Export — ${docs.length} documents exported to CSV`);
  };

  const filteredDocuments = documents.filter((d) => {
    const statusMatch = filter.status ? d.status === filter.status : true;
    const typeMatch = filter.type ? d.type === filter.type : true;
    const searchMatch = filter.search ? d.name.toLowerCase().includes(filter.search.toLowerCase()) : true;
    return statusMatch && typeMatch && searchMatch;
  });

  return (
    <main className="p-8 space-y-6 max-w-full mx-auto">
      {/* Header with scripture */}
      <div className="flex justify-between items-center flex-wrap gap-2">
        <h1 className="text-3xl font-bold">📂 Document Control</h1>
        <HaloIndicator day={7} />
      </div>
      <p className="text-gray-700 mb-3">
        Manage SOPs, manuals, and certificates reverently. <br />
        <span className="text-yellow-700 font-semibold">
          “Let all things be done decently and in order.” — 1 Corinthians 14:40
        </span>
      </p>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={addDocument}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          + Add Document
        </button>
        <button
          onClick={() => exportToCSV(filteredDocuments)}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          📄 Export CSV
        </button>

        <select
          className="border rounded px-2 py-1"
          value={filter.status || ""}
          onChange={(e) => setFilter({ ...filter, status: e.target.value || undefined })}
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Reviewed">Reviewed</option>
          <option value="Approved">Approved</option>
          <option value="Archived">Archived</option>
        </select>

        <select
          className="border rounded px-2 py-1"
          value={filter.type || ""}
          onChange={(e) => setFilter({ ...filter, type: e.target.value || undefined })}
        >
          <option value="">All Types</option>
          <option value="SOP">SOP</option>
          <option value="Manual">Manual</option>
          <option value="Certificate">Certificate</option>
        </select>

        <input
          type="text"
          placeholder="Search by Name"
          className="border rounded px-2 py-1 flex-1 min-w-[200px]"
          value={filter.search || ""}
          onChange={(e) => setFilter({ ...filter, search: e.target.value })}
        />
      </div>

      {/* Document Table */}
      <div className="overflow-x-auto rounded-2xl border mt-6">
        <table className="w-full border-collapse border text-sm table-auto">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2 text-left">Name</th>
              <th className="border px-3 py-2">Type</th>
              <th className="border px-3 py-2">Version</th>
              <th className="border px-3 py-2">Status</th>
              <th className="border px-3 py-2">Last Updated</th>
              <th className="border px-3 py-2">Expiry</th>
              <th className="border px-3 py-2">Versions</th>
              <th className="border px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDocuments.map((doc) => (
              <tr
                key={doc.id}
                className={`hover:bg-gray-50 ${
                  isExpiringSoon(doc.expiry) ? "bg-yellow-100 ring-1 ring-yellow-300" : ""
                }`}
                title={isExpiringSoon(doc.expiry) ? "Expiring soon! Glorify the Lord by reviewing." : ""}
              >
                {/* Corrected Name Input */}
                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={doc.name}
                    placeholder="Document Name"
                    onChange={(e) => updateDocumentAndSync({ ...doc, name: e.target.value })}
                  />
                </td>

                <td className="border px-3 py-2">
                  <select
                    className="w-full border rounded px-2 py-1"
                    value={doc.type}
                    onChange={(e) => updateDocumentAndSync({ ...doc, type: e.target.value })}
                  >
                    <option>SOP</option>
                    <option>Manual</option>
                    <option>Certificate</option>
                  </select>
                </td>

                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={doc.version}
                    onChange={(e) => updateDocumentAndSync({ ...doc, version: e.target.value })}
                  />
                </td>

                <td className="border px-3 py-2">
                  <StatusBadge status={doc.status} />
                </td>

                <td className="border px-3 py-2">
                  <input
                    type="date"
                    className="w-full border rounded px-2 py-1"
                    value={doc.lastUpdated}
                    onChange={(e) => updateDocumentAndSync({ ...doc, lastUpdated: e.target.value })}
                  />
                </td>

                <td className="border px-3 py-2">
                  <input
                    type="date"
                    className="w-full border rounded px-2 py-1"
                    value={doc.expiry}
                    onChange={(e) => updateDocumentAndSync({ ...doc, expiry: e.target.value })}
                  />
                </td>

                <td className="border px-3 py-2 space-y-1">
                  {doc.versions?.map((v) => (
                    <div key={v.id} className="flex items-center justify-between">
                      <a href={v.fileUrl} target="_blank" className="text-blue-600 hover:underline">
                        {v.fileName}
                      </a>
                      <span className="text-xs text-gray-500">{new Date(v.uploadedAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                  <input
                    type="file"
                    className="mt-1"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) uploadVersionedFile(doc.id, e.target.files[0]);
                    }}
                  />
                </td>

                <td className="border px-3 py-2 space-x-2">
                  <button
                    className="text-blue-600 hover:underline"
                    onClick={() => {
                      if (!isDocumentValid(doc)) {
                        alert("🙏 Please fill all required fields before updating.");
                        return;
                      }
                      updateDocumentAndSync(doc);
                    }}
                  >
                    Update
                  </button>
                  <button className="text-green-600 hover:underline" onClick={() => approveDocument(doc)}>
                    Approve
                  </button>
                  <button className="text-red-600 hover:underline" onClick={() => removeDocumentAndSync(doc.id)}>
                    Archive
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer scripture */}
      <p className="text-sm italic text-gray-500 mt-4">
        ✨ “Commit your work to the Lord, and your plans will be established.” — Proverbs 16:3
      </p>
    </main>
  );
}

function StatusBadge({ status }: { status: Document["status"] }) {
  const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium";
  const styles =
    status === "Pending"
      ? "bg-red-100 text-red-800"
      : status === "Reviewed"
      ? "bg-amber-100 text-amber-800"
      : status === "Approved"
      ? "bg-emerald-100 text-emerald-800"
      : "bg-gray-100 text-gray-700"; // Archived
  return <span className={`${base} ${styles}`}>{status}</span>;
}
