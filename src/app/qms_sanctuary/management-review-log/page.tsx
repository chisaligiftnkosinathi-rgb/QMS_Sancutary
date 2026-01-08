// src/app/qms_sanctuary/management-review-log/page.tsx - CONSECRATED FOUNDATION

'use client';

import React, { useState, useEffect, useCallback } from "react";
import QMSLayout from '@/app/QMSLayout'; 
import { useAuthContext } from '@/context/AuthContext'; 
import Link from "next/link";
import HaloIndicator from "@/components/HaloIndicator";
import { Users, FileCheck, Award, PlusIcon } from 'lucide-react';

// Hypothetical Secured API utility functions for Management Review
import { 
    fetchManagementReviews, 
    createManagementReview, 
    updateManagementReview, 
    deleteManagementReview 
} from '@/api/management-review'; 

/* ---------- Types (HLS 9.3 Aligned) ---------- */

type ReviewStatus = "Scheduled" | "Conducted" | "Actions Pending" | "Closed";

interface ManagementReview {
    id: string; 
    reviewCode: string; // Unique Identifier (e.g., MR-2025-Q4)
    reviewTitle: string;
    dateOfReview: string;
    attendees: string[]; // List of participants (Top Management names/IDs)
    keyInputsSummary: string; // Summary of Audit Results, NC/CAPA status, Performance data (HLS 9.3.2)
    suitabilityConclusion: string; // Conclusion on QMS suitability, adequacy, and effectiveness (HLS 9.3.3)
    outputsActions: string; // MANDATORY: Decisions and actions related to improvement and resources (HLS 9.3.3)
    nextReviewDate: string;
    status: ReviewStatus;
    minutesPath: string | null; // Link to the official meeting minutes/document
}


const ManagementReviewLogPage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [reviewLog, setReviewLog] = useState<ManagementReview[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Authorization: Only Top Management and Quality Management roles can manage this log
    const canManageReviews = ['admin', 'CEO', 'Director', 'Quality Manager'].includes(user?.role || '');

    // --- API Data Loading ---
    const loadReviews = useCallback(async () => {
        if (!isAuthenticated) return;
        setIsLoading(true);
        try {
            const data = await fetchManagementReviews(); 
            // Assuming the API returns a structure like { reviews: [...] }
            setReviewLog(data.reviews);
            setError(null);
        } catch (err) {
            console.error("Error loading management review log:", err);
            setError("⚠️ Failed to load the Management Review Log from the Sanctuary server.");
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadReviews();
    }, [loadReviews]);

    // --- API CRUD Handlers ---
    
    const handleAddReview = async () => {
        if (!canManageReviews) return alert("Authorization denied.");

        try {
            const now = new Date().toISOString().slice(0, 10);
            const nextQuarter = new Date(new Date().setMonth(new Date().getMonth() + 3)).toISOString().slice(0, 10);
            
            const newRecord: Omit<ManagementReview, "id"> = {
                reviewCode: `MR-${new Date().getFullYear()}-Q${Math.ceil((new Date().getMonth() + 1) / 3)}`,
                reviewTitle: `Quarterly QMS Review - Q${Math.ceil((new Date().getMonth() + 1) / 3)}`,
                dateOfReview: now,
                attendees: ['CEO', 'Quality Manager', 'Operations Manager'],
                keyInputsSummary: "Audit results, NC/CAPA status, performance metrics, and customer feedback reviewed.",
                suitabilityConclusion: "The QMS remains suitable, adequate, and effective to achieve organizational objectives.",
                outputsActions: "Decision made to allocate resources for X training and purchase Y equipment. Action owner: [Owner].",
                nextReviewDate: nextQuarter,
                status: "Scheduled",
                minutesPath: null,
            };
            
            await createManagementReview(newRecord);
            await loadReviews(); 
        } catch (error) {
            console.error("Error adding management review:", error);
            setError("Failed to add new management review record.");
        }
    };

    const handleUpdateReview = async (id: string, patch: Partial<ManagementReview>) => {
        if (!canManageReviews) return alert("Authorization denied.");

        // Optimistic update
        setReviewLog(prev => prev.map(r => (r.id === id ? { ...r, ...patch } : r)));

        try {
            await updateManagementReview(id, patch);
        } catch (error) {
            console.error("Error updating management review:", error);
            setError("Failed to update record. State restored from server.");
            loadReviews(); // Reload on error
        }
    };

    const handleDeleteReview = async (id: string) => {
        if (!canManageReviews) return alert("Authorization denied.");
        if (!window.confirm("Permanently delete this management review record? This is highly sensitive for audit compliance.")) return;

        try {
            await deleteManagementReview(id); 
            await loadReviews();
        } catch (error) {
            setError("Failed to delete management review record.");
        }
    };

    // --- UI Helpers ---

    const StatusPill = ({ status }: { status: ReviewStatus }) => {
        let color = 'bg-gray-100 text-gray-800';
        if (status === 'Closed') color = 'bg-green-100 text-green-800';
        if (status === 'Conducted') color = 'bg-blue-100 text-blue-800';
        if (status === 'Actions Pending') color = 'bg-amber-100 text-amber-800';
        if (status === 'Scheduled') color = 'bg-purple-100 text-purple-800';
        
        return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{status}</span>;
    };


    // --- UI Rendering ---

    if (!isAuthenticated) {
        return <QMSLayout title="Management Review Log">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Management Review Log.</div>
        </QMSLayout>;
    }

    return (
        <QMSLayout title="Management Review Log (HLS 9.3)">
            <main className="p-8 space-y-6 max-w-full mx-auto">
                <header className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">👑 Management Review Log</h1>
                    <HaloIndicator day={7} />
                </header>

                <p className="text-700">
                    Records the formal assessment by Top Management of the QMS's suitability, adequacy, and effectiveness at planned intervals. **Required audit input and output documentation.** (HLS 9.3)
                </p>

                {error && (
                    <div className="p-3 bg-red-100 text-red-800 border border-red-300 rounded">
                        <strong>{error}</strong>
                    </div>
                )}
                
                <div className="flex flex-wrap gap-3 mb-4">
                    {canManageReviews && (
                        <button
                            className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 shadow-md transition flex items-center gap-2"
                            onClick={handleAddReview}
                        >
                            <PlusIcon size={16} /> Schedule New Review
                        </button>
                    )}
                    
                    <Link href="/qms_sanctuary/audit-schedule" className="text-sm underline text-blue-700 hover:text-blue-900 self-center">
                        ← View Audit Schedule
                    </Link>
                </div>

                {isLoading ? (
                    <div className="text-center p-10 text-lg">Loading Top Management Records...</div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm">
                        <table className="min-w-full text-xs md:text-sm">
                            <thead className="bg-gray-50 text-left">
                                <tr>
                                    <th className="px-3 py-2">Code / Title</th>
                                    <th className="px-3 py-2">Date / Next Review</th>
                                    <th className="px-3 py-2">Key Inputs Summary</th>
                                    <th className="px-3 py-2 text-green-700">Outputs & Actions (HLS 9.3.3)</th>
                                    <th className="px-3 py-2">Status</th>
                                    {canManageReviews && <th className="px-3 py-2">Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {reviewLog.map((r) => (
                                    <tr key={r.id} className="border-t hover:bg-purple-50 transition">
                                        <td className="px-3 py-2 font-semibold">
                                            {r.reviewCode}
                                            <input className="w-full border rounded px-1 text-xs disabled:bg-gray-100 mt-1 font-normal" value={r.reviewTitle} onChange={evt=>handleUpdateReview(r.id, {reviewTitle:evt.target.value})} disabled={!canManageReviews} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <span className="text-gray-700 block text-xs font-semibold">Held: {r.dateOfReview}</span>
                                            <div className="flex items-center gap-1 mt-1 text-red-700">
                                                <Calendar size={12} />
                                                <input type="date" className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={r.nextReviewDate} onChange={evt=>handleUpdateReview(r.id, {nextReviewDate:evt.target.value})} disabled={!canManageReviews} />
                                            </div>
                                        </td>
                                        <td className="px-3 py-2 text-xs">
                                            <textarea className="w-full border rounded px-1 text-xs disabled:bg-gray-100 resize-none" rows={3} placeholder="Key Inputs Summary..." value={r.keyInputsSummary} onChange={evt=>handleUpdateReview(r.id, {keyInputsSummary:evt.target.value})} disabled={!canManageReviews} />
                                            <span className="text-gray-500 block text-xs mt-1">Attendees: {r.attendees.join(', ')}</span>
                                        </td>
                                        <td className="px-3 py-2 text-green-700 font-semibold text-xs">
                                            <textarea className="w-full border rounded px-1 text-xs disabled:bg-gray-100 resize-none mb-1 font-semibold" rows={2} placeholder="Conclusion..." value={r.suitabilityConclusion} onChange={evt=>handleUpdateReview(r.id, {suitabilityConclusion:evt.target.value})} disabled={!canManageReviews} />
                                            <textarea className="w-full border rounded px-1 text-xs disabled:bg-gray-100 resize-none" rows={2} placeholder="Outputs and Actions..." value={r.outputsActions} onChange={evt=>handleUpdateReview(r.id, {outputsActions:evt.target.value})} disabled={!canManageReviews} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.status} onChange={evt=>handleUpdateReview(r.id, {status:evt.target.value as ReviewStatus})} disabled={!canManageReviews}>
                                                <option>Scheduled</option>
                                                <option>Conducted</option>
                                                <option>Actions Pending</option>
                                                <option>Closed</option>
                                            </select>
                                        </td>
                                        {canManageReviews && (
                                            <td className="px-3 py-2 space-x-2">
                                                <a href={r.minutesPath || '#'} target="_blank" rel="noopener noreferrer" className={`text-blue-600 text-xs hover:underline ${!r.minutesPath && 'opacity-50 cursor-not-allowed'}`}>Minutes</a>
                                                <button className="text-red-600 text-xs hover:underline" onClick={() => handleDeleteReview(r.id)}>Remove</button>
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

export default ManagementReviewLogPage;