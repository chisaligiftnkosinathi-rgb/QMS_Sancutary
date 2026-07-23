"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Truck, Plus, Trash2, List, BarChart4 } from "lucide-react";

// --- Components (Card, CardContent, Layout) ---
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
  created_at?: string;
  evaluation_status?: string;
}

// --- Backend Base URL ---
const API_BASE = "http://localhost:8000/approved_suppliers";

// --- Supplier Form ---
const SupplierForm = ({ refresh }: { refresh: () => void }) => {
  const [name, setName] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [status, setStatus] = useState("Pending Review");
  const [scope, setScope] = useState("");
  const [evaluationDate, setEvaluationDate] = useState("");
  const [reEvaluationDue, setReEvaluationDue] = useState("");
  const [performanceNotes, setPerformanceNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const resetForm = () => {
    setName("");
    setSupplierId("");
    setStatus("Pending Review");
    setScope("");
    setEvaluationDate("");
    setReEvaluationDue("");
    setPerformanceNotes("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !supplierId || !scope) {
      setMessage("Name, ID, and Scope are required.");
      return;
    }
    setIsSubmitting(true);
    setMessage("");

    try {
      const res = await fetch(API_BASE + "/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          supplier_id: supplierId.toUpperCase(),
          status,
          scope,
          evaluation_date: evaluationDate || undefined,
          re_evaluation_due: reEvaluationDue || undefined,
          performance_notes: performanceNotes,
        }),
      });
      if (!res.ok) throw new Error("Failed to register supplier");
      setMessage(`🚚 Supplier "${name}" registered with status: ${status}`);
      resetForm();
      refresh(); // Refresh table
    } catch (err) {
      console.error(err);
      setMessage("Error registering supplier. Check console.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="mb-8 border-t-4 border-violet-500">
      <CardContent>
        <h3 className="text-2xl font-bold text-violet-800 mb-4 flex items-center gap-2">
          <Plus size={24} /> Register New External Provider (HLS 8.4)
        </h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input type="text" placeholder="Supplier Name" value={name} onChange={(e) => setName(e.target.value)} required className="p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition md:col-span-2"/>
          <input type="text" placeholder="Supplier ID" value={supplierId} onChange={(e) => setSupplierId(e.target.value)} required className="p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition"/>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition">
            <option value="Approved">Approved</option>
            <option value="Conditional">Conditional</option>
            <option value="Rejected">Rejected</option>
            <option value="Pending Review">Pending Review</option>
          </select>
          <input type="text" placeholder="Scope of Provision" value={scope} onChange={(e) => setScope(e.target.value)} className="p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition md:col-span-4"/>
          <input type="date" value={evaluationDate} onChange={(e) => setEvaluationDate(e.target.value)} className="p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition"/>
          <input type="date" value={reEvaluationDue} onChange={(e) => setReEvaluationDue(e.target.value)} className="p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition"/>
          <textarea placeholder="Performance Notes" value={performanceNotes} onChange={(e) => setPerformanceNotes(e.target.value)} rows={2} className="md:col-span-2 p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition"/>
          <motion.button type="submit" disabled={isSubmitting} className="md:col-span-4 bg-violet-600 text-white font-bold p-3 rounded-lg hover:bg-violet-700 transition disabled:bg-violet-400 shadow-md mt-4">
            {isSubmitting ? "Submitting Record..." : "Register External Provider"}
          </motion.button>
        </form>
        {message && <p className={`mt-4 text-center font-semibold ${message.includes("Error") ? "text-red-600" : "text-green-600"}`}>{message}</p>}
      </CardContent>
    </Card>
  );
};

// --- Supplier Table ---
const SupplierTable = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSuppliers = async () => {
    try {
      const res = await fetch(API_BASE + "/");
      if (!res.ok) throw new Error("Failed to fetch suppliers");
      const data: Supplier[] = await res.json();
      setSuppliers(data);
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

  useEffect(() => { fetchSuppliers(); }, []);

  if (loading) return <div className="text-center p-10 text-lg text-violet-700">Loading Approved Suppliers...</div>;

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
                <tr><td colSpan={6} className="px-6 py-4 text-center text-gray-500 italic">No external providers registered yet.</td></tr>
              ) : suppliers.map((s) => (
                <motion.tr key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="hover:bg-violet-50">
                  <td className="px-6 py-4 text-sm text-gray-500"><div className="font-semibold text-gray-900">{s.name}</div><div className="text-xs text-violet-700 italic">{s.scope} ({s.supplier_id})</div></td>
                  <td className="px-6 py-4 text-xs text-gray-500 max-w-xs overflow-hidden truncate">{s.performance_notes || "No recent notes."}</td>
                  <td className="px-6 py-4 text-center"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${s.status==="Approved"?"bg-green-100 text-green-800":s.status==="Conditional"?"bg-yellow-100 text-yellow-800":s.status==="Rejected"?"bg-red-100 text-red-800":"bg-gray-200 text-gray-800"}`}>{s.status}</span></td>
                  <td className="px-6 py-4 text-xs text-center font-medium"><div>Last: {s.evaluation_date||"N/A"}</div><div>Due: {s.re_evaluation_due||"N/A"}</div></td>
                  <td className="px-6 py-4 text-center"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full border ${s.evaluation_status==="Valid"?"bg-green-100 text-green-800 border-green-400":s.evaluation_status==="Review Soon"?"bg-yellow-100 text-yellow-800 border-yellow-400":"bg-red-100 text-red-800 border-red-400"}`}>{s.evaluation_status}</span></td>
                  <td className="px-6 py-4 text-right text-sm font-medium"><button onClick={() => handleDelete(s.id)} className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50 transition" title="Delete Record"><Trash2 size={16} /></button></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-6 text-sm text-gray-500 border-t mt-4"><BarChart4 size={16} className="inline mr-2 text-violet-600"/> Monitoring external providers ensures conformity of products/services.</div>
      </CardContent>
    </Card>
  );
};

// --- Main Page ---
const ApprovedSuppliersPage = () => {
  return (
    <QMSLayout title="QMS Approved Supplier List (HLS 8.4)">
      <motion.main className="p-8 space-y-8 max-w-7xl mx-auto" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold text-violet-900 flex items-center justify-center gap-3"><Truck size={32} /> Approved External Provider List</h1>
          <p className="italic text-gray-600 text-lg">Tracking evaluation and performance monitoring of suppliers (HLS 8.4).</p>
        </header>

        <SupplierForm refresh={() => window.location.reload()} />
        <SupplierTable />
      </motion.main>
    </QMSLayout>
  );
};

export default ApprovedSuppliersPage;
