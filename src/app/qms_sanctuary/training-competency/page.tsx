// src/app/qms_sanctuary/training-competency/page.tsx - CONSECRATED VERSION

'use client';

import React, { useState, useEffect, useCallback } from "react";
import QMSLayout from '@/app/QMSLayout';
import { useAuthContext } from '@/context/AuthContext'; 
import HaloIndicator from "@/components/HaloIndicator";
import Link from "next/link";

// Hypothetical Secured API utility functions for the three tables
// NOTE: In a real app, Staff is fetched via the Personnel API endpoint.
import { fetchPersonnel } from '@/api/personnel';
import { fetchTrainingRecords } from '@/api/training'; 
import { 
    fetchCompetencies, 
    createCompetency, 
    updateCompetency, 
    deleteCompetency 
} from '@/api/competency'; 

/* ---------- Types (Aligned with Secured API/Database Schema) ---------- */

// Re-using the types from the Personnel and Training pages, with additions for Competency
interface Staff {
    id: string; // From Personnel Register
    name: string;
    role: string;
    department: string;
}

interface TrainingRecord {
    id: string;
    staffId: string;
    title: string; // Renamed from 'course' for consistency
    status: "Completed" | "In Progress" | "Scheduled" | "Overdue";
    dueDate: string | null; // Used 'dueDate' instead of 'next' for clarity
    trainer: string;
}

type AssessmentType = "Practical" | "Theoretical" | "Observation" | "On-the-Job";
type CompetencyResult = "Competent" | "Not Yet Competent";

interface Competency {
    id: string;
    trainingId: string; // Links to TrainingRecord
    assessmentType: AssessmentType;
    score: number | null;
    result: CompetencyResult;
    date: string; // Assessment date
    assessor: string; // User ID/Name of assessor
    notes?: string;
    createdAt?: string; 
    updatedAt?: string; 
}


const TrainingCompetencyPage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [staff, setStaff] = useState<Staff[]>([]);
    const [trainings, setTrainings] = useState<TrainingRecord[]>([]);
    const [competencies, setCompetencies] = useState<Competency[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Authorization: Only quality management roles can manage competency records
    const canManageRecords = ['admin', 'Quality Manager', 'Shepherd', 'Trainer'].includes(user?.role || '');


    // --- API Data Loading ---
    const loadData = useCallback(async () => {
        if (!isAuthenticated) return;
        setIsLoading(true);
        setError(null);
        try {
            // Fetch Staff (Personnel) Data
            const staffData = await fetchPersonnel();
            setStaff(staffData.personnel.map((p: any) => ({
                id: p.id,
                name: p.name,
                role: p.role,
                department: p.role.includes('Analyst') ? 'Laboratory' : 'QMS/Admin', // Simple mapping
            })));

            // Fetch Training Data
            const trainingData = await fetchTrainingRecords();
            setTrainings(trainingData.records.map((r: any) => ({
                id: r.id,
                staffId: r.stewardId,
                title: r.title,
                status: r.status,
                dueDate: r.dueDate,
                trainer: r.assignedBy, // Re-using assignedBy as trainer for simplicity
            })));

            // Fetch Competency Data
            const compData = await fetchCompetencies();
            setCompetencies(compData.competencies);

        } catch (err) {
            console.error("Error loading combined data:", err);
            setError("⚠️ Failed to load the complete Training and Competency Matrix from the server.");
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadData();
    }, [loadData]);


    // --- API CRUD Handlers for Competency ---
    
    // Note: Staff and Training CRUD should ideally happen on their respective pages.
    // This page focuses on *linking* training outcomes to competency assessments.

    const handleAddCompetency = async (trainingId: string) => {
        if (!canManageRecords) return alert("Authorization denied.");

        try {
            const today = new Date().toISOString().slice(0, 10);
            const newComp: Omit<Competency, "id"> = {
                trainingId,
                assessmentType: "Practical",
                result: "Not Yet Competent",
                score: null,
                date: today,
                assessor: user?.name || 'Assessor Unknown',
                notes: "",
            };

            await createCompetency(newComp);
            await loadData();
        } catch (error) {
            setError("Failed to add new competency record.");
        }
    };

    const handleUpdateCompetency = async (id: string, patch: Partial<Competency>) => {
        if (!canManageRecords) return alert("Authorization denied.");

        // Optimistic update
        setCompetencies(prev => prev.map(c => (c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c)));

        try {
            await updateCompetency(id, patch);
        } catch (error) {
            console.error("Error updating competency:", error);
            setError("Failed to update competency. State restored from server.");
            loadData(); // Reload on error
        }
    };

    const handleRemoveCompetency = async (id: string) => {
        if (!canManageRecords) return alert("Authorization denied.");
        if (!window.confirm("Permanently delete this competency assessment?")) return;

        try {
            await deleteCompetency(id);
            await loadData();
        } catch (error) {
            setError("Failed to delete competency record.");
        }
    };

    // --- Helper Functions ---
    const getStaffName = (staffId: string) => staff.find(s => s.id === staffId)?.name || "Unknown Staff";
    const getTrainingTitle = (trainingId: string) => trainings.find(t => t.id === trainingId)?.title || "Unknown Course";
    
    const StatusPill = ({ status, next }: { status: TrainingRecord["status"]; next: string | null }) => {
        let bg = "bg-green-100 text-green-800";
        if (status === "In Progress") bg = "bg-amber-100 text-amber-800";
        if (next && new Date(next) < new Date() || status === "Overdue") bg = "bg-red-100 text-red-800";
        return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${bg}`}>{status}</span>;
    };
    
    // --- UI Rendering ---

    if (!isAuthenticated) {
        return <QMSLayout title="Training & Competency Matrix">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Training and Competency Matrix.</div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="Training & Competency Matrix (HLS 7.2)">
            <main className="p-8 max-w-6xl mx-auto space-y-6">
                <h1 className="text-3xl font-bold">📖 Training & Competency Matrix</h1>

                <HaloIndicator day={7} />

                <p className="text-gray-600">
                    This matrix links staff roles, mandatory training (HLS 7.2), and recorded competency assessments.
                    <br/>
                    <Link href="/qms_sanctuary/personnel" className="text-blue-700 underline text-sm">Manage Staff on Personnel Register</Link> | <Link href="/qms_sanctuary/training" className="text-blue-700 underline text-sm">Manage Training Log Separately</Link>
                </p>

                {error && (
                    <div className="bg-red-100 border-l-4 border-red-500 p-4 rounded-md">
                        <p className="text-red-800 font-medium">{error}</p>
                    </div>
                )}
                
                {isLoading ? (
                    <div className="text-center p-10 text-lg">Loading the Sanctified Training Matrix...</div>
                ) : (
                    <>
                         {/* Trainings Table (Focusing on Competency Action) */}
                        <div className="overflow-x-auto rounded-2xl border mt-6">
                            <h2 className="px-4 py-3 font-semibold text-lg bg-gray-50 border-b">🛠 Training Records Requiring Assessment</h2>
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="px-4 py-2 text-left">Staff</th>
                                        <th className="px-4 py-2 text-left">Course Title</th>
                                        <th className="px-4 py-2 text-left">Status</th>
                                        <th className="px-4 py-2 text-left">Due Date</th>
                                        <th className="px-4 py-2 text-left">Trainer</th>
                                        {canManageRecords && <th className="px-4 py-2 text-left">Competency Action</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {trainings.map(t => (
                                        <tr key={t.id} className="border-t hover:bg-gray-50">
                                            <td className="px-4 py-2">{getStaffName(t.staffId)}</td>
                                            <td className="px-4 py-2 font-medium">{t.title}</td>
                                            <td className="px-4 py-2"><StatusPill status={t.status as TrainingRecord["status"]} next={t.dueDate} /></td>
                                            <td className="px-4 py-2 text-red-500">{t.dueDate || 'N/A'}</td>
                                            <td className="px-4 py-2">{t.trainer}</td>
                                            {canManageRecords && (
                                                <td className="px-4 py-2">
                                                    <button
                                                        onClick={() => handleAddCompetency(t.id)}
                                                        className="text-blue-600 underline text-xs hover:text-blue-800"
                                                    >
                                                        + Assess Competency
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        
                        {/* Competency Assessment Table */}
                        <div className="overflow-x-auto rounded-2xl border mt-6">
                            <h2 className="px-4 py-3 font-semibold text-lg bg-gray-50 border-b">✅ Competency Assessments Log</h2>
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="px-4 py-2 text-left">Staff</th>
                                        <th className="px-4 py-2 text-left">Course</th>
                                        <th className="px-4 py-2 text-left">Type</th>
                                        <th className="px-4 py-2 text-left">Result</th>
                                        <th className="px-4 py-2 text-left">Date</th>
                                        <th className="px-4 py-2 text-left">Assessor</th>
                                        {canManageRecords && <th className="px-4 py-2 text-left">Actions</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {competencies.map(c => {
                                        const staffName = getStaffName(trainings.find(t => t.id === c.trainingId)?.staffId || "");
                                        const courseName = getTrainingTitle(c.trainingId);
                                        return (
                                            <tr key={c.id} className="border-t hover:bg-gray-50">
                                                <td className="px-4 py-2">{staffName}</td>
                                                <td className="px-4 py-2">{courseName}</td>
                                                <td className="px-4 py-2">
                                                    <select
                                                        className="border rounded px-2 py-1 text-xs disabled:bg-gray-100"
                                                        value={c.assessmentType}
                                                        onChange={e => handleUpdateCompetency(c.id, { assessmentType: e.target.value as AssessmentType })}
                                                        disabled={!canManageRecords}
                                                    >
                                                        <option>Practical</option>
                                                        <option>Theoretical</option>
                                                        <option>Observation</option>
                                                        <option>On-the-Job</option>
                                                    </select>
                                                </td>
                                                <td className="px-4 py-2">
                                                    <select
                                                        className={`border rounded px-2 py-1 text-xs font-semibold ${c.result === 'Competent' ? 'text-green-700' : 'text-red-700'} disabled:bg-gray-100`}
                                                        value={c.result}
                                                        onChange={e => handleUpdateCompetency(c.id, { result: e.target.value as CompetencyResult })}
                                                        disabled={!canManageRecords}
                                                    >
                                                        <option>Competent</option>
                                                        <option>Not Yet Competent</option>
                                                    </select>
                                                </td>
                                                <td className="px-4 py-2">
                                                    <input type="date" className="w-full border rounded px-2 py-1 text-xs disabled:bg-gray-100" value={c.date} onChange={e => handleUpdateCompetency(c.id, { date: e.target.value })} disabled={!canManageRecords} />
                                                </td>
                                                <td className="px-4 py-2">
                                                    <input className="w-full border rounded px-2 py-1 text-xs disabled:bg-gray-100" value={c.assessor} onChange={e => handleUpdateCompetency(c.id, { assessor: e.target.value })} disabled={!canManageRecords} />
                                                </td>
                                                {canManageRecords && (
                                                    <td className="px-4 py-2 space-x-2">
                                                        <button className="text-red-600 underline text-xs" onClick={() => handleRemoveCompetency(c.id)}>Remove</button>
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                <p className="text-sm italic text-gray-500 mt-4">
                    ✨ “Train up a child in the way he should go; even when he is old he will not depart from it.” — Proverbs 22:6
                </p>
            </main>
        </QMSLayout>
    );
}

export default TrainingCompetencyPage;