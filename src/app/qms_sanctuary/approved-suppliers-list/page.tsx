"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Truck, List, Trash2, BarChart4 } from "lucide-react";

// --- Components ---
const Card = ({ children, className = "" }: any) => (
  <div className={`rounded-xl border bg-white shadow-lg ${className}`}>{children}</div>
);

const CardContent = ({ children, className = "" }: any) => (
  <div className={`p-6 ${className}`}>{children}</div>
);

const QMSLayout = ({ children, title }: any) => (
  <div className="min-h-screen bg-gray-50 font-sans">
    <header className="p-4 bg-white shadow-md">
      <h2 className="text-xl font-bold text-gray-800">{title}</h2>
    </header>
    <main>{children}</main>
  </div>
);

// --- Supplier Type ---
interface Supplier {
  id?: number;
  name: string;
  supplier_id: string;
  status: string;
  scope: string;
  evaluation_date?: string;
  re_evaluation_due?: string;
  performance_notes?: string;
  evaluation_status?: string;
}

// --- Backend API ---
const API_BASE = "http://localhost:8000/approved_suppliers";

// --- Helper: Determine evaluation status ---
const getEvaluationStatus = (reEvalDue?: string): string => {
  if (!reEvalDue) return "Valid";
  const today = new Date();
  const due = new Date(reEvalDue);
  const diff = (due.getTime() - today.getTime()) / (1000 * 3600 * 24);
  if (diff < 0) return "Overdue";
  if (diff <= 60) return "Review Soon";
  return "Valid";
};

// --- Approved Supplier List Component ---
const ApprovedSuppliersList = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSuppliers = async () => {
    try {
      const res = await fetch(API_BASE + "/");
      if (!res.ok) throw new Error("Failed to fetch suppliers");
      const data: Supplier[] = await res.json();
      // Add evaluation_status
      const enriched = data.map((s) => ({
        ...s,
        evaluation_status: getEvaluationStatus(s.re_evaluation_due),
      }));
      setSuppliers(enriched);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id?: number) => {
    if (!id || !window.confirm("Remove this supplier?")) return;
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      fetchSuppliers();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  if (loading)
    return <div className="text-center p-10 text-lg text-violet-700">Loading Approved Suppliers...</div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved": return "bg-green-100 text-green-800";
      case "Conditional": return "bg-yellow-100 text-yellow-800";
      case "Rejected": return "bg-red-100 text-red-800";
      case "Pending Review": return "bg-gray-200 text-gray-800";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  const getReEvalColor = (status: string) => {
    switch (status) {
      case "Valid": return "bg-green-100 text-green-800 border-green-400";
      case "Review Soon": return "bg-yellow-100 text-yellow-800 border-yellow-400";
      case "Overdue": return "bg-red-100 text-red-800 border-red-400";
      default: return "bg-gray-100 text-gray-600 border-gray-400";
    }
  };

  return (
    <Card>
      <CardContent className="p-0">
        <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
          <List size={24} /> Approved Supplier Roster ({suppliers.length})
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier/Scope</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance Notes</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Evaluation Dates</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Re-Eval Comp.</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {suppliers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500 italic">
                    No external providers registered yet.
                  </td>
                </tr>
              ) : suppliers.map((s) => (
                <motion.tr key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="hover:bg-violet-50">
                  <td className="px-6 py-4 text-sm text-gray-500">
                    <div className="font-semibold text-gray-900">{s.name}</div>
                    <div className="text-xs text-violet-700 italic">{s.scope} ({s.supplier_id})</div>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500 max-w-xs overflow-hidden truncate">{s.performance_notes || "No recent notes."}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(s.status)}`}>{s.status}</span>
                  </td>
                  <td className="px-6 py-4 text-xs text-center font-medium">
                    <div>Last: {s.evaluation_date || "N/A"}</div>
                    <div>Due: {s.re_evaluation_due || "N/A"}</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full border ${getReEvalColor(s.evaluation_status || "Valid")}`}>{s.evaluation_status}</span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <button onClick={() => handleDelete(s.id)} className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50 transition" title="Delete Record">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-6 text-sm text-gray-500 border-t mt-4">
          <BarChart4 size={16} className="inline mr-2 text-violet-600"/> Monitoring suppliers ensures conformity for legal/QMS purposes.
        </div>
      </CardContent>
    </Card>
  );
};

// --- Main Page ---
const ApprovedSuppliersListPage = () => {
  return (
    <QMSLayout title="QMS Approved Supplier List (HLS 8.4)">
      <motion.main className="p-8 space-y-8 max-w-7xl mx-auto" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold text-violet-900 flex items-center justify-center gap-3">
            <Truck size={32} /> Legal Approved Supplier Roster
          </h1>
          <p className="italic text-gray-600 text-lg">
            This page displays all approved external suppliers as part of the official QMS/HLS 8.4 record.
          </p>
        </header>

        <ApprovedSuppliersList />
      </motion.main>
    </QMSLayout>
  );
};

export default ApprovedSuppliersListPage;
