// src/app/qms_sanctuary/training/page.tsx - CONSECRATED VERSION

'use client';

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import QMSLayout from '@/app/QMSLayout';
import { useAuthContext } from '@/context/AuthContext'; 
import jsPDF from "jspdf";
import "jspdf-autotable";
import HaloIndicator from "@/components/HaloIndicator";

// Hypothetical Secured API utility functions for Training
import { 
    fetchTrainingRecords, 
    createTrainingRecord, 
    updateTrainingRecord, 
    deleteTrainingRecord 
} from '@/api/training'; 

/* ---------- Types (Aligned with Secured API/Database Schema) ---------- */

type TrainingStatus = "Completed" | "In Progress" | "Scheduled" | "Overdue";
type TrainingType = "Internal" | "External" | "Self-Study" | "Refresher";
type TrainingPriority = "Critical" | "High" | "Medium" | "Low";
type CompetencyStatus = "Competent" | "Needs Improvement" | "Not Assessed";

interface TrainingRecord {
    id: string; // API generated ID
    title: string;
    stewardId: string; // Foreign key to Personnel table
    stewardName: string; // Denormalized for display
    status: TrainingStatus;
    type: TrainingType;
    priority: TrainingPriority;
    completionDate: string | null;
    plannedDate: string | null;
    dueDate: string | null;
    competencyScore: number | null;
    competencyStatus: CompetencyStatus;
    assignedBy: string; // User ID/Name of assigned person
    linkedDocumentPath?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
    sanctifiedBy?: string; // Approver of competency
    isSanctified: boolean;
}

const TrainingLogPage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [records, setRecords] = useState<TrainingRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Authorization: Only quality management/training roles can manage records
    const canManageRecords = ['admin', 'Quality Manager', 'Shepherd'].includes(user?.role || '');

    // --- API Data Loading ---
    const loadTrainingRecords = useCallback(async () => {
        if (!isAuthenticated) return;
        setIsLoading(true);
        try {
            const data = await fetchTrainingRecords(); 
            setRecords(data.records);
            setError(null);
        } catch (err) {
            console.error("Error loading training records:", err);
            setError("⚠️ Failed to load the Training Log from the Sanctuary server.");
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadTrainingRecords();
    }, [loadTrainingRecords]);

    // --- API CRUD Handlers ---

    const handleAddRecord = async () => {
        if (!canManageRecords) return alert("Authorization denied.");

        try {
            const now = new Date();
            const newRecord: Omit<TrainingRecord, "id"> = {
                title: "New Training Topic",
                stewardId: "",
                stewardName: "Unassigned Steward",
                status: "Scheduled",
                type: "Internal",
                priority: "Medium",
                completionDate: null,
                plannedDate: now.toISOString().slice(0, 10),
                dueDate: new Date(now.setDate(now.getDate() + 90)).toISOString().slice(0, 10),
                competencyScore: null,
                competencyStatus: "Not Assessed",
                assignedBy: user?.name || 'System',
                linkedDocumentPath: "",
                notes: "",
                createdAt: now.toISOString(),
                updatedAt: now.toISOString(),
                sanctifiedBy: "",
                isSanctified: false,
            };
            
            await createTrainingRecord(newRecord);
            await loadTrainingRecords(); // Reload to get the ID and updated list
        } catch (error) {
            console.error("Error adding training record:", error);
            setError("Failed to add new training record.");
        }
    };

    const handleUpdateRecord = async (id: string, patch: Partial<TrainingRecord>) => {
        if (!canManageRecords) return alert("Authorization denied.");

        // Optimistic update
        setRecords(prev => prev.map(r => (r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString() } : r)));

        try {
            await updateTrainingRecord(id, patch);
        } catch (error) {
            console.error("Error updating training record:", error);
            setError("Failed to update record. State restored from server.");
            loadTrainingRecords(); // Reload on error
        }
    };

    const handleRemoveRecord = async (id: string) => {
        if (!canManageRecords) return alert("Authorization denied.");
        if (!window.confirm("Are you sure you want to delete this training record?")) return;

        try {
            await deleteTrainingRecord(id);
            await loadTrainingRecords();
        } catch (error) {
            setError("Failed to remove training record.");
        }
    };

    // --- Export Handlers (Client-Side) ---

    const exportCSV = () => {
        if (records.length === 0) {
            alert("⚠️ No training records to export.");
            return;
        }
        // ... (Export logic remains the same)
        const csvHeader = [
             "ID", "Title","Steward ID","Steward Name","Status","Type","Priority",
             "Completion Date","Planned Date","Due Date","Competency Score",
             "Competency Status","Assigned By","Linked Document","Notes",
             "Created At","Updated At","Sanctified By","Is Sanctified"
        ];
        const csvBody = records.map(r => [
             r.id, r.title,r.stewardId,r.stewardName,r.status,r.type,r.priority,
             r.completionDate,r.plannedDate,r.dueDate,r.competencyScore,
             r.competencyStatus,r.assignedBy,r.linkedDocumentPath,r.notes,
             r.createdAt,r.updatedAt,r.sanctifiedBy,r.isSanctified ? "Yes" : "No"
        ]);
        const csvContent = [csvHeader, ...csvBody].map(row => row.map(c => `"${c || ""}"`).join(",")).join("\n");
        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `training_log_${new Date().toISOString().split("T")[0]}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const exportPDF = () => {
        if (records.length === 0) {
            alert("⚠️ No training records to export.");
            return;
        }
        // ... (PDF Export logic remains the same, adapted to use record.id for key)
        const doc = new jsPDF();
        doc.setFont("times", "bold");
        doc.setFontSize(20);
        doc.text("📜 QMS Training Log", 105, 20, { align: "center" });
        doc.setFont("times", "normal");
        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 30);

        const tableData = records.map(r => [
            r.id, r.title, r.stewardName, r.status, r.type, 
            r.plannedDate || "", r.dueDate || "", r.competencyStatus,
            r.assignedBy, r.isSanctified ? "Yes" : "No"
        ]);

        (doc as any).autoTable({
            head: [["ID","Title","Steward","Status","Type","Planned","Due","Competency","Assigned By","Sanctified"]],
            body: tableData,
            startY: 40,
            styles: { font: "times", fontSize: 8, cellPadding: 2 },
            headStyles: { fillColor: [52, 152, 219], textColor: 255 }, // Changed color for visual distinction
            alternateRowStyles: { fillColor: [245,245,245] },
        });

        doc.save(`training_log_${new Date().toISOString().split("T")[0]}.pdf`);
    };

    // --- UI Rendering ---

    if (!isAuthenticated) {
        return <QMSLayout title="Training Log">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Training Log.</div>
        </QMSLayout>;
    }

    return (
        <QMSLayout title="Training Log (HLS 7.2)">
            <main className="p-8 space-y-6 max-w-full mx-auto">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">📖 Training Log & QMS Alignment</h1>
                    <HaloIndicator day={7} />
                </div>

                <p className="text-gray-700">
                    Comprehensive record of training, competence, and authorization activities required by HLS 7.2.
                </p>

                {error && (
                    <div className="p-3 bg-red-100 text-red-800 border border-red-300 rounded">
                        <strong>{error}</strong>
                    </div>
                )}
                
                <div className="flex flex-wrap gap-3 mb-4">
                    {canManageRecords && (
                        <button
                            className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 shadow-md transition"
                            onClick={handleAddRecord}
                        >
                            + Add Training
                        </button>
                    )}
                    
                    <button
                        className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-100 shadow-sm transition"
                        onClick={exportCSV}
                    >
                        ⭳ Export CSV
                    </button>

                    <button
                        className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-100 shadow-sm transition"
                        onClick={exportPDF}
                    >
                        📜 Export PDF
                    </button>

                    <Link href="/qms_sanctuary" className="text-sm underline text-blue-700 hover:text-blue-900 self-center">
                        ← Back to QMS Sanctuary
                    </Link>
                </div>

                {isLoading ? (
                    <div className="text-center p-10 text-lg">Loading Training Scrolls...</div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm">
                        <table className="min-w-full text-xs md:text-sm">
                            <thead className="bg-gray-50 text-left">
                                <tr>
                                    <th className="px-2 py-1">ID</th>
                                    <th className="px-2 py-1">Title</th>
                                    <th className="px-2 py-1">Steward</th>
                                    <th className="px-2 py-1">Status</th>
                                    <th className="px-2 py-1">Type</th>
                                    <th className="px-2 py-1">Priority</th>
                                    <th className="px-2 py-1">Planned</th>
                                    <th className="px-2 py-1">Due</th>
                                    <th className="px-2 py-1">Score</th>
                                    <th className="px-2 py-1">Competency</th>
                                    <th className="px-2 py-1">Assigned By</th>
                                    <th className="px-2 py-1">Sanctified</th>
                                    {canManageRecords && <th className="px-2 py-1">Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {records.map((r) => (
                                    <tr key={r.id} className="border-t hover:bg-blue-50 transition">
                                        <td className="px-2 py-1 text-gray-500">{r.id.substring(0, 4)}...</td>
                                        <td className="px-2 py-1"><input className="w-full border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.title} onChange={e=>handleUpdateRecord(r.id,{title:e.target.value})} disabled={!canManageRecords} /></td>
                                        <td className="px-2 py-1"><input className="w-full border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.stewardName} onChange={e=>handleUpdateRecord(r.id,{stewardName:e.target.value})} disabled={!canManageRecords} /></td>
                                        <td className="px-2 py-1">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.status} onChange={e=>handleUpdateRecord(r.id,{status:e.target.value as TrainingStatus})} disabled={!canManageRecords}>
                                                <option>Completed</option>
                                                <option>In Progress</option>
                                                <option>Scheduled</option>
                                                <option>Overdue</option>
                                            </select>
                                        </td>
                                        <td className="px-2 py-1">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.type} onChange={e=>handleUpdateRecord(r.id,{type:e.target.value as TrainingType})} disabled={!canManageRecords}>
                                                <option>Internal</option>
                                                <option>External</option>
                                                <option>Self-Study</option>
                                                <option>Refresher</option>
                                            </select>
                                        </td>
                                        <td className="px-2 py-1">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.priority} onChange={e=>handleUpdateRecord(r.id,{priority:e.target.value as TrainingPriority})} disabled={!canManageRecords}>
                                                <option>Critical</option>
                                                <option>High</option>
                                                <option>Medium</option>
                                                <option>Low</option>
                                            </select>
                                        </td>
                                        <td className="px-2 py-1"><input type="date" className="w-full border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.plannedDate || ""} onChange={e=>handleUpdateRecord(r.id,{plannedDate:e.target.value})} disabled={!canManageRecords} /></td>
                                        <td className="px-2 py-1"><input type="date" className="w-full border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.dueDate || ""} onChange={e=>handleUpdateRecord(r.id,{dueDate:e.target.value})} disabled={!canManageRecords} /></td>
                                        <td className="px-2 py-1"><input type="number" className="w-full border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.competencyScore || ""} onChange={e=>handleUpdateRecord(r.id,{competencyScore:Number(e.target.value)})} disabled={!canManageRecords} /></td>
                                        <td className="px-2 py-1">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.competencyStatus} onChange={e=>handleUpdateRecord(r.id,{competencyStatus:e.target.value as CompetencyStatus})} disabled={!canManageRecords}>
                                                <option>Competent</option>
                                                <option>Needs Improvement</option>
                                                <option>Not Assessed</option>
                                            </select>
                                        </td>
                                        <td className="px-2 py-1"><input className="w-full border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.assignedBy} onChange={e=>handleUpdateRecord(r.id,{assignedBy:e.target.value})} disabled={!canManageRecords} /></td>
                                        <td className="px-2 py-1">
                                            <input type="checkbox" checked={r.isSanctified} onChange={e=>handleUpdateRecord(r.id,{isSanctified:e.target.checked})} disabled={!canManageRecords} />
                                        </td>
                                        {canManageRecords && (
                                            <td className="px-2 py-1 space-x-1">
                                                <button className="text-red-600 text-xs hover:underline" onClick={()=>handleRemoveRecord(r.id)}>Remove</button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <p className="text-sm italic text-gray-500 mt-4">
                    ✨ “Train up a child in the way he should go; even when he is old he will not depart from it.” — Proverbs 22:6
                </p>
            </main>
        </QMSLayout>
    );
}

export default TrainingLogPage;