"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import HaloIndicator from "@/components/HaloIndicator";
import { db, auth } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  getDoc,
} from "firebase/firestore";

// Spirit-led Audit type
type Audit = {
  id: string;
  name: string;
  type: "Internal" | "External" | "Surveillance";
  date: string;
  findings: string;
  status: "Open" | "In Progress" | "Closed";
  createdAt: any;
  sanctified: boolean;
};

export default function AuditTrackerPage() {
  const [audits, setAudits] = useState<Audit[]>([]);
  const [filterStatus, setFilterStatus] = useState<Audit["status"] | "All">("All");
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);

  // Fetch current user role
  useEffect(() => {
    const fetchUserRole = async () => {
      if (auth.currentUser) {
        const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
        setCurrentUserRole(userDoc.data()?.role ?? null);
      }
    };
    fetchUserRole();
  }, []);

  const userCanEdit = currentUserRole === "Shepherd" || currentUserRole === "Watchman";

  // Real-time Firestore listener
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "audits"), (snapshot) => {
      const liveAudits = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Audit[];
      setAudits(liveAudits);
    });
    return () => unsubscribe();
  }, []);

  const addAudit = async () => {
    if (!userCanEdit) return alert("Insufficient permissions");

    const newAudit: Omit<Audit, "id"> = {
      name: "",
      type: "Internal",
      date: new Date().toISOString().slice(0, 10),
      findings: "",
      status: "Open",
      createdAt: serverTimestamp(),
      sanctified: true,
    };

    try {
      await addDoc(collection(db, "audits"), newAudit);
    } catch (err) {
      console.error("Failed to add audit:", err);
      alert("Add Audit Failed");
    }
  };

  const updateAuditFirestore = async (id: string, patch: Partial<Audit>) => {
    if (!userCanEdit) return alert("Insufficient permissions");

    try {
      await updateDoc(doc(db, "audits", id), patch);
    } catch (err) {
      console.error("Failed to update audit:", err);
      alert("Update Failed");
    }
  };

  const removeAuditFirestore = async (id: string) => {
    if (!userCanEdit) return alert("Insufficient permissions");

    try {
      await deleteDoc(doc(db, "audits", id));
    } catch (err) {
      console.error("Failed to remove audit:", err);
      alert("Delete Failed");
    }
  };

  const filteredAudits = audits.filter(
    (a) => filterStatus === "All" || a.status === filterStatus
  );

  const exportAuditsToCSV = (audits: Audit[]) => {
    const csv = [
      ["ID", "Name", "Type", "Date", "Findings", "Status", "Created At", "Sanctified"],
      ...audits.map((a) => [
        a.id,
        a.name,
        a.type,
        a.date,
        a.findings,
        a.status,
        a.createdAt?.toDate ? a.createdAt.toDate().toISOString() : a.createdAt,
        a.sanctified ? "Yes" : "No",
      ]),
    ]
      .map((row) => row.map((col) => `"${col}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "qms_audits.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">🔍 QMS Audit Tracker</h1>
        <HaloIndicator day={7} />
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-2">
        <button
          className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium shadow-sm hover:bg-gray-50"
          onClick={addAudit}
        >
          + New Audit
        </button>

        <button
          className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium shadow-sm hover:bg-gray-50"
          onClick={() => exportAuditsToCSV(filteredAudits)}
        >
          📄 Export CSV
        </button>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as Audit["status"] | "All")}
          className="border rounded px-2 py-1 text-sm"
        >
          <option>All</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Closed</option>
        </select>

        <Link
          href="/qms_sanctuary"
          className="text-sm underline underline-offset-4 text-blue-700 hover:text-blue-900"
        >
          🔙 Back to Sanctuary Home
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm mt-4">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr className="text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
              <th className="px-4 py-3">Audit Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Findings</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white text-sm">
            {filteredAudits.map((a) => (
              <tr key={a.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={a.name}
                    placeholder="Audit Name"
                    onChange={(e) => updateAuditFirestore(a.id, { name: e.target.value })}
                  />
                </td>
                <td className="px-4 py-3">
                  <select
                    className="w-full border rounded px-2 py-1 mt-1"
                    value={a.type}
                    onChange={(e) =>
                      updateAuditFirestore(a.id, { type: e.target.value as Audit["type"] })
                    }
                  >
                    <option>Internal</option>
                    <option>External</option>
                    <option>Surveillance</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <input
                    type="date"
                    className="w-full border rounded px-2 py-1"
                    value={a.date}
                    onChange={(e) => updateAuditFirestore(a.id, { date: e.target.value })}
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={a.findings}
                    placeholder="Findings"
                    onChange={(e) => updateAuditFirestore(a.id, { findings: e.target.value })}
                  />
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-white ${
                      a.status === "Open"
                        ? "bg-red-500"
                        : a.status === "In Progress"
                        ? "bg-yellow-500"
                        : "bg-green-500"
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="px-4 py-3 space-x-2">
                  <button
                    className="text-green-600 hover:underline"
                    onClick={() => updateAuditFirestore(a.id, { status: "In Progress" })}
                  >
                    In Progress
                  </button>
                  <button
                    className="text-emerald-600 hover:underline"
                    onClick={() => updateAuditFirestore(a.id, { status: "Closed" })}
                  >
                    Close
                  </button>
                  <button
                    className="text-red-600 hover:underline"
                    onClick={() => removeAuditFirestore(a.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
