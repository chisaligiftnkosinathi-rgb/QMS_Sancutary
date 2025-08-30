"use client";

import { useState, useEffect } from "react";
import HaloIndicator from "@/components/HaloIndicator";

type Document = {
  id: string;
  name: string;
  type: string;
  version: string;
  status: "Pending" | "Approved" | "Archived";
  lastUpdated: string;
  expiry: string;
};

export default function DocumentControlPage() {
  const storageKey = "documents:records";
  const [documents, setDocuments] = useState<Document[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    if (raw) setDocuments(JSON.parse(raw));
  }, []);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(documents));
  }, [documents]);

  const addDocument = () => {
    const newDoc: Document = {
      id: crypto.randomUUID(),
      name: "",
      type: "",
      version: "V1",
      status: "Pending",
      lastUpdated: new Date().toISOString().slice(0, 10),
      expiry: new Date(new Date().setFullYear(new Date().getFullYear() + 1))
        .toISOString()
        .slice(0, 10),
    };
    setDocuments([newDoc, ...documents]);
  };

  return (
    <main className="p-8 space-y-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold">📂 Document Control</h1>

      <HaloIndicator day={7} />

      <p className="text-gray-600">
        Upload and manage SOPs, manuals, and certificates with reverence. <br />
        “Let all things be done decently and in order.” — 1 Corinthians 14:40
      </p>

      <button
        onClick={addDocument}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        + Upload Document
      </button>

      <div className="overflow-x-auto rounded-2xl border mt-6">
        <table className="w-full border-collapse border text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2 text-left">Name</th>
              <th className="border px-3 py-2">Type</th>
              <th className="border px-3 py-2">Version</th>
              <th className="border px-3 py-2">Status</th>
              <th className="border px-3 py-2">Last Updated</th>
              <th className="border px-3 py-2">Expiry</th>
              <th className="border px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((doc) => (
              <tr key={doc.id}>
                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={doc.name}
                    placeholder="Document Name"
                    onChange={(e) =>
                      updateDocument(documents, setDocuments, doc.id, { name: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={doc.type}
                    placeholder="Type"
                    onChange={(e) =>
                      updateDocument(documents, setDocuments, doc.id, { type: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={doc.version}
                    onChange={(e) =>
                      updateDocument(documents, setDocuments, doc.id, { version: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <select
                    className="w-full border rounded px-2 py-1"
                    value={doc.status}
                    onChange={(e) =>
                      updateDocument(documents, setDocuments, doc.id, { status: e.target.value as Document["status"] })
                    }
                  >
                    <option>Pending</option>
                    <option>Approved</option>
                    <option>Archived</option>
                  </select>
                </td>
                <td className="border px-3 py-2">
                  <input
                    type="date"
                    className="w-full border rounded px-2 py-1"
                    value={doc.lastUpdated}
                    onChange={(e) =>
                      updateDocument(documents, setDocuments, doc.id, { lastUpdated: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <input
                    type="date"
                    className="w-full border rounded px-2 py-1"
                    value={doc.expiry}
                    onChange={(e) =>
                      updateDocument(documents, setDocuments, doc.id, { expiry: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2 space-x-2">
                  <button
                    className="text-blue-600 hover:underline"
                    onClick={() => alert(`Viewing ${doc.name || "document"}`)}
                  >
                    View
                  </button>
                  <button
                    className="text-green-600 hover:underline"
                    onClick={() => alert(`Updating ${doc.name || "document"}`)}
                  >
                    Update
                  </button>
                  <button
                    className="text-red-600 hover:underline"
                    onClick={() => removeDocument(documents, setDocuments, doc.id)}
                  >
                    Archive
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-sm italic text-gray-500">
        ✨ “Commit your work to the Lord, and your plans will be established.” — Proverbs 16:3
      </p>
    </main>
  );
}

// Helpers
function updateDocument(
  docs: Document[],
  setDocs: (v: Document[]) => void,
  id: string,
  patch: Partial<Document>
) {
  setDocs(docs.map((d) => (d.id === id ? { ...d, ...patch } : d)));
}

function removeDocument(docs: Document[], setDocs: (v: Document[]) => void, id: string) {
  setDocs(docs.filter((d) => d.id !== id));
}
