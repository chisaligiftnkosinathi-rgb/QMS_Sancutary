// src/app/qms_sanctuary/audit-schedule/page.tsx - CONSECRATED FOUNDATION

'use client';

import React, { useState, useEffect, useCallback } from "react";
import QMSLayout from '@/app/QMSLayout'; 
import { useAuthContext } from '@/context/AuthContext'; 
import Link from "next/link";
import HaloIndicator from "@/components/HaloIndicator";
import { Calendar, CheckCircle, Target, PlusIcon } from 'lucide-react';

// Hypothetical Secured API utility functions for Audit Schedule
import { 
    fetchAuditSchedule, 
    createAuditScheduleItem, 
    updateAuditScheduleItem, 
    deleteAuditScheduleItem 
} from '@/api/audits'; 

/* ---------- Types (HLS 9.2 Aligned) ---------- */

type AuditStatus = "Planned" | "Scheduled" | "In Progress" | "Completed" | "Cancelled";
type AuditArea = "Management (HLS 4-5)" | "Resources (HLS 7)" | "Operation (HLS 8)" | "Improvement (HLS 9-10)" | "Specific Process";
type AuditType = "Internal QMS" | "Supplier" | "Process Specific" | "Desk Audit";

interface AuditScheduleItem {
    id: string; 
    auditCode: string; // Unique Identifier (e.g., IA-2025-Q1-01)
    title: string;
    type: AuditType;
    areaOfFocus: AuditArea;
    leadAuditorId: string; // Personnel ID
    auditeeArea: string; // Department/Process to be audited
    plannedStartDate: string;
    plannedEndDate: string;
    actualCompletionDate: string | null;
    status: AuditStatus;
    reportPath: string | null; // Link to the final audit report
    linkedNCs: string[]; // List of NC codes generated from this audit
}


const AuditSchedulePage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [schedule, setSchedule] = useState<AuditScheduleItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Authorization: Only roles responsible for QMS management or auditing can manage the schedule
    const canManageSchedule = ['admin', 'Quality Manager', 'Lead Auditor'].includes(user?.role || '');

    // --- API Data Loading ---
    const loadSchedule = useCallback(async () => {
        if (!isAuthenticated) return;
        setIsLoading(true);
        try {
            const data = await fetchAuditSchedule(); 
            // Assuming the API returns a structure like { schedule: [...] }
            setSchedule(data.schedule);
            setError(null);
        } catch (err) {
            console.error("Error loading audit schedule:", err);
            setError("⚠️ Failed to load the Audit Schedule from the Sanctuary server.");
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadSchedule();
    }, [loadSchedule]);

    // --- API CRUD Handlers ---
    
    const handleAddScheduleItem = async () => {
        if (!canManageSchedule) return alert("Authorization denied.");

        try {
            const now = new Date().toISOString().slice(0, 10);
            const futureDate = new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().slice(0, 10);
            
            const newRecord: Omit<AuditScheduleItem, "id"> = {
                auditCode: `IA-${new Date().getFullYear()}-Q${Math.ceil((new Date().getMonth() + 1) / 3)}-${String(schedule.length + 1).padStart(2, '0')}`,
                title: "New Internal Audit",
                type: "Internal QMS",
                areaOfFocus: "Resources (HLS 7)",
                leadAuditorId: user?.id || 'System Auditor',
                auditeeArea: "Training & Competence",
                plannedStartDate: futureDate,
                plannedEndDate: futureDate, // Assuming 1-day audit for simplicity
                actualCompletionDate: null,
                status: "Planned",
                reportPath: null,
                linkedNCs: [],
            };
            
            await createAuditScheduleItem(newRecord);
            await loadSchedule(); 
        } catch (error) {
            console.error("Error adding audit schedule item:", error);
            setError("Failed to add new audit schedule item.");
        }
    };

    const handleUpdateScheduleItem = async (id: string, patch: Partial<AuditScheduleItem>) => {
        if (!canManageSchedule) return alert("Authorization denied.");

        // Special logic for completion
        if (patch.status === "Completed" && !patch.actualCompletionDate) {
            patch.actualCompletionDate = new Date().toISOString().slice(0, 10);
        }

        // Optimistic update
        setSchedule(prev => prev.map(a => (a.id === id ? { ...a, ...patch } : a)));

        try {
            await updateAuditScheduleItem(id, patch);
        } catch (error) {
            console.error("Error updating audit schedule item:", error);
            setError("Failed to update record. State restored from server.");
            loadSchedule(); // Reload on error
        }
    };

    const handleDeleteScheduleItem = async (id: string) => {
        if (!canManageSchedule) return alert("Authorization denied.");
        if (!window.confirm("Permanently remove this audit schedule item?")) return;

        try {
            await deleteAuditScheduleItem(id); 
            await loadSchedule();
        } catch (error) {
            setError("Failed to delete audit schedule item.");
        }
    };

    // --- UI Helpers ---

    const StatusPill = ({ status }: { status: AuditStatus }) => {
        let color = 'bg-gray-100 text-gray-800';
        if (status === 'Completed') color = 'bg-green-100 text-green-800';
        if (status === 'Planned' || status === 'Scheduled') color = 'bg-blue-100 text-blue-800';
        if (status === 'In Progress') color = 'bg-amber-100 text-amber-800';
        if (status === 'Cancelled') color = 'bg-red-100 text-red-800';
        
        return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{status}</span>;
    };


    // --- UI Rendering ---

    if (!isAuthenticated) {
        return <QMSLayout title="Audit Schedule">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Audit Schedule.</div>
        </QMSLayout>;
    }

    return (
        <QMSLayout title="Internal Audit Schedule (HLS 9.2)">
            <main className="p-8 space-y-6 max-w-full mx-auto">
                <header className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">📅 QMS Audit Schedule</h1>
                    <HaloIndicator day={7} />
                </header>

                <p className="text-gray-700">
                    The plan for internal audits, ensuring all relevant processes and clauses of the QMS are reviewed at planned intervals based on status and importance. (HLS 9.2)
                </p>

                {error && (
                    <div className="p-3 bg-red-100 text-red-800 border border-red-300 rounded">
                        <strong>{error}</strong>
                    </div>
                )}
                
                <div className="flex flex-wrap gap-3 mb-4">
                    {canManageSchedule && (
                        <button
                            className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 shadow-md transition flex items-center gap-2"
                            onClick={handleAddScheduleItem}
                        >
                            <PlusIcon size={16} /> Add Audit
                        </button>
                    )}
                    
                    <Link href="/qms_sanctuary/ncapa-log" className="text-sm underline text-blue-700 hover:text-blue-900 self-center">
                        → View NC/CAPA Log
                    </Link>
                </div>

                {isLoading ? (
                    <div className="text-center p-10 text-lg">Loading the Annual Audit Plan...</div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm">
                        <table className="min-w-full text-xs md:text-sm">
                            <thead className="bg-gray-50 text-left">
                                <tr>
                                    <th className="px-3 py-2">Code / Title</th>
                                    <th className="px-3 py-2">Area of Focus</th>
                                    <th className="px-3 py-2">Lead Auditor</th>
                                    <th className="px-3 py-2 text-blue-600">Planned Dates</th>
                                    <th className="px-3 py-2">Completion</th>
                                    <th className="px-3 py-2">Status</th>
                                    {canManageSchedule && <th className="px-3 py-2">Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {schedule.map((a) => (
                                    <tr key={a.id} className="border-t hover:bg-yellow-50 transition">
                                        <td className="px-3 py-2 font-semibold">
                                            {a.auditCode}
                                            <input className="w-full border rounded px-1 text-xs disabled:bg-gray-100 mt-1 font-normal" value={a.title} onChange={evt=>handleUpdateScheduleItem(a.id, {title:evt.target.value})} disabled={!canManageSchedule} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={a.areaOfFocus} onChange={evt=>handleUpdateScheduleItem(a.id, {areaOfFocus:evt.target.value as AuditArea})} disabled={!canManageSchedule}>
                                                <option>Management (HLS 4-5)</option>
                                                <option>Resources (HLS 7)</option>
                                                <option>Operation (HLS 8)</option>
                                                <option>Improvement (HLS 9-10)</option>
                                                <option>Specific Process</option>
                                            </select>
                                            <span className="text-gray-500 block text-xs mt-1">Auditee: {a.auditeeArea}</span>
                                        </td>
                                        <td className="px-3 py-2 text-xs">
                                             <input className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={a.leadAuditorId} onChange={evt=>handleUpdateScheduleItem(a.id, {leadAuditorId:evt.target.value})} disabled={!canManageSchedule} />
                                        </td>
                                        <td className="px-3 py-2 text-blue-700">
                                            Start: <input type="date" className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={a.plannedStartDate} onChange={evt=>handleUpdateScheduleItem(a.id, {plannedStartDate:evt.target.value})} disabled={!canManageSchedule} />
                                            End: <input type="date" className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={a.plannedEndDate} onChange={evt=>handleUpdateScheduleItem(a.id, {plannedEndDate:evt.target.value})} disabled={!canManageSchedule} />
                                        </td>
                                        <td className="px-3 py-2 text-green-700">
                                            <input type="date" className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={a.actualCompletionDate || ''} onChange={evt=>handleUpdateScheduleItem(a.id, {actualCompletionDate:evt.target.value})} disabled={!canManageSchedule || a.status === 'Completed'} />
                                            <span className="text-gray-500 block text-xs mt-1">NCs Raised: {a.linkedNCs.length}</span>
                                        </td>
                                        <td className="px-3 py-2">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={a.status} onChange={evt=>handleUpdateScheduleItem(a.id, {status:evt.target.value as AuditStatus})} disabled={!canManageSchedule}>
                                                <option>Planned</option>
                                                <option>Scheduled</option>
                                                <option>In Progress</option>
                                                <option>Completed</option>
                                                <option>Cancelled</option>
                                            </select>
                                        </td>
                                        {canManageSchedule && (
                                            <td className="px-3 py-2 space-x-2">
                                                <a href={a.reportPath || '#'} target="_blank" rel="noopener noreferrer" className={`text-blue-600 text-xs hover:underline ${!a.reportPath && 'opacity-50 cursor-not-allowed'}`}>Report</a>
                                                <button className="text-red-600 text-xs hover:underline" onClick={() => handleDeleteScheduleItem(a.id)}>Remove</button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </QMSLayout>
    );
};

export default AuditSchedulePage;