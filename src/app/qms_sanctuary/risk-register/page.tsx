// src/app/qms_sanctuary/risk-register/page.tsx - CONSECRATED FOUNDATION

'use client';

import React, { useState, useEffect, useCallback } from "react";
import QMSLayout from '@/app/QMSLayout'; 
import { useAuthContext } from '@/context/AuthContext'; 
import Link from "next/link";
import HaloIndicator from "@/components/HaloIndicator";
import { AlertTriangle, TrendingUp, PlusIcon } from 'lucide-react';

// Hypothetical Secured API utility functions for Risk Register
import { 
    fetchRisks, 
    createRisk, 
    updateRisk, 
    deleteRisk 
} from '@/api/risks'; 

/* ---------- Types (HLS 6.1 Aligned) ---------- */

type RiskCategory = "Operational" | "Financial" | "Compliance" | "Strategic" | "Infrastructure";
type RiskStatus = "Open" | "Mitigation in Progress" | "Treated/Acceptable" | "Closed";

// Risk Matrix Components (Likelihood/Consequence/Score 1-5)
type Likelihood = 1 | 2 | 3 | 4 | 5; // 1=Rare, 5=Almost Certain
type Consequence = 1 | 2 | 3 | 4 | 5; // 1=Minor, 5=Catastrophic

interface RiskRecord {
    id: string; 
    riskCode: string; // Unique Identifier (e.g., RISK-OP-001)
    title: string;
    category: RiskCategory;
    processArea: string; // e.g., Calibration, Document Control, Testing
    dateIdentified: string;
    likelihoodScore: Likelihood;
    consequenceScore: Consequence;
    inherentRiskScore: number; // Likelihood * Consequence
    currentControls: string;
    mitigationPlan: string;
    residualRiskScore: number; // Score after implementing mitigation
    ownerId: string; // Personnel ID responsible for managing the risk
    status: RiskStatus;
    reviewDate: string; // Next scheduled review date
}


const RiskRegisterPage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [riskList, setRiskList] = useState<RiskRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Authorization: Roles involved in quality management and strategic planning
    const canManageRisks = ['admin', 'Quality Manager', 'Director', 'Process Owner'].includes(user?.role || '');

    // --- API Data Loading ---
    const loadRisks = useCallback(async () => {
        if (!isAuthenticated) return;
        setIsLoading(true);
        try {
            const data = await fetchRisks(); 
            setRiskList(data.risks);
            setError(null);
        } catch (err) {
            console.error("Error loading risk register:", err);
            setError("⚠️ Failed to load the Risk Register from the Sanctuary server.");
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadRisks();
    }, [loadRisks]);

    // --- Utility Functions ---
    
    const calculateScore = (L: Likelihood, C: Consequence): number => L * C;

    // --- API CRUD Handlers ---
    
    const handleAddRisk = async () => {
        if (!canManageRisks) return alert("Authorization denied.");

        try {
            const now = new Date().toISOString().slice(0, 10);
            const nextReview = new Date(new Date().setMonth(new Date().getMonth() + 6)).toISOString().slice(0, 10);
            
            const inherentScore = calculateScore(3, 3); // Default Medium Risk
            
            const newRecord: Omit<RiskRecord, "id"> = {
                riskCode: `RISK-${Math.floor(Math.random() * 900) + 100}`,
                title: "New Operational Risk (Untreated)",
                category: "Operational",
                processArea: "Testing Procedures",
                dateIdentified: now,
                likelihoodScore: 3,
                consequenceScore: 3,
                inherentRiskScore: inherentScore,
                currentControls: "Initial controls are minimal.",
                mitigationPlan: "Define actions to reduce L or C.",
                residualRiskScore: inherentScore, // Starts equal to inherent
                ownerId: user?.id || 'System Owner',
                status: "Open",
                reviewDate: nextReview,
            };
            
            await createRisk(newRecord);
            await loadRisks(); 
        } catch (error) {
            console.error("Error adding risk:", error);
            setError("Failed to add new risk record.");
        }
    };

    const handleUpdateRisk = async (id: string, patch: Partial<RiskRecord>) => {
        if (!canManageRisks) return alert("Authorization denied.");
        
        // Find current risk record to calculate updated scores
        const currentRisk = riskList.find(r => r.id === id);
        if (!currentRisk) return;

        // Recalculate inherent risk if L or C is updated
        let updatedInherentScore = currentRisk.inherentRiskScore;
        if (patch.likelihoodScore !== undefined || patch.consequenceScore !== undefined) {
            updatedInherentScore = calculateScore(
                patch.likelihoodScore || currentRisk.likelihoodScore,
                patch.consequenceScore || currentRisk.consequenceScore
            );
            patch.inherentRiskScore = updatedInherentScore;
        }
        
        // For simplicity, we assume mitigation plan changes also update residual risk
        // A real system would calculate residual risk based on L/C *after* treatment.
        let updatedResidualScore = patch.residualRiskScore || currentRisk.residualRiskScore;
        if (patch.mitigationPlan !== undefined) {
             // Example: Mitigation plan reduces risk by 5 points.
             updatedResidualScore = Math.max(1, updatedInherentScore - 5); 
             patch.residualRiskScore = updatedResidualScore;
        }

        // Optimistic update
        setRiskList(prev => prev.map(r => (r.id === id ? { ...r, ...currentRisk, ...patch } : r)));

        try {
            await updateRisk(id, patch);
        } catch (error) {
            console.error("Error updating risk:", error);
            setError("Failed to update record. State restored from server.");
            loadRisks(); // Reload on error
        }
    };

    const handleDeleteRisk = async (id: string) => {
        if (!canManageRisks) return alert("Authorization denied.");
        if (!window.confirm("Permanently remove this risk record? Only close risks that are no longer relevant.")) return;

        try {
            await deleteRisk(id); 
            await loadRisks();
        } catch (error) {
            setError("Failed to delete risk record.");
        }
    };

    // --- UI Helpers ---

    const RiskPill = ({ score }: { score: number }) => {
        let color = 'bg-gray-100 text-gray-800';
        let level = 'Trivial';
        
        if (score >= 15) { color = 'bg-red-200 text-red-800'; level = 'High/Extreme'; }
        else if (score >= 10) { color = 'bg-orange-200 text-orange-800'; level = 'High'; }
        else if (score >= 6) { color = 'bg-yellow-200 text-yellow-800'; level = 'Medium'; }
        else if (score >= 3) { color = 'bg-green-200 text-green-800'; level = 'Low'; }
        
        return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{score} ({level})</span>;
    };


    // --- UI Rendering ---

    if (!isAuthenticated) {
        return <QMSLayout title="Risk Register">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Risk Register.</div>
        </QMSLayout>;
    }

    return (
        <QMSLayout title="Risk and Opportunities Register (HLS 6.1)">
            <main className="p-8 space-y-6 max-w-full mx-auto">
                <header className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">⚠️ Risk Register</h1>
                    <HaloIndicator day={8} />
                </header>

                <p className="text-gray-700">
                    Systematic identification, analysis, evaluation, and treatment of risks that could affect the quality management system's ability to achieve intended results (HLS 6.1).
                </p>

                {error && (
                    <div className="p-3 bg-red-100 text-red-800 border border-red-300 rounded">
                        <strong>{error}</strong>
                    </div>
                )}
                
                <div className="flex flex-wrap gap-3 mb-4">
                    {canManageRisks && (
                        <button
                            className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 shadow-md transition flex items-center gap-2"
                            onClick={handleAddRisk}
                        >
                            <PlusIcon size={16} /> Identify New Risk
                        </button>
                    )}
                    
                    <Link href="/qms_sanctuary" className="text-sm underline text-blue-700 hover:text-blue-900 self-center">
                        ← Back to QMS Sanctuary
                    </Link>
                </div>

                {isLoading ? (
                    <div className="text-center p-10 text-lg">Loading the Risk Matrix...</div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm">
                        <table className="min-w-full text-xs md:text-sm">
                            <thead className="bg-gray-50 text-left">
                                <tr>
                                    <th className="px-3 py-2">Code / Title</th>
                                    <th className="px-3 py-2">Inherent Risk (L x C)</th>
                                    <th className="px-3 py-2">Mitigation Plan / Owner</th>
                                    <th className="px-3 py-2 text-green-700">Residual Risk</th>
                                    <th className="px-3 py-2">Status</th>
                                    <th className="px-3 py-2">Next Review</th>
                                    {canManageRisks && <th className="px-3 py-2">Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {riskList.map((r) => (
                                    <tr key={r.id} className="border-t hover:bg-gray-50 transition">
                                        <td className="px-3 py-2 font-semibold">
                                            {r.riskCode}
                                            <input className="w-full border rounded px-1 text-xs disabled:bg-gray-100 mt-1 font-normal" value={r.title} onChange={evt=>handleUpdateRisk(r.id, {title:evt.target.value})} disabled={!canManageRisks} />
                                            <span className="text-gray-500 block text-xs mt-1">Area: {r.processArea} ({r.category})</span>
                                        </td>
                                        <td className="px-3 py-2 text-center">
                                            <RiskPill score={r.inherentRiskScore} />
                                            <div className="flex justify-center gap-2 mt-1 text-xs">
                                                L: <input type="number" min="1" max="5" className="w-8 border rounded px-1" value={r.likelihoodScore} onChange={evt=>handleUpdateRisk(r.id, {likelihoodScore: parseInt(evt.target.value) as Likelihood})} disabled={!canManageRisks} /> 
                                                C: <input type="number" min="1" max="5" className="w-8 border rounded px-1" value={r.consequenceScore} onChange={evt=>handleUpdateRisk(r.id, {consequenceScore: parseInt(evt.target.value) as Consequence})} disabled={!canManageRisks} />
                                            </div>
                                        </td>
                                        <td className="px-3 py-2 text-xs">
                                            <textarea className="w-full border rounded px-1 text-xs disabled:bg-gray-100 resize-none mb-1" rows={2} placeholder="Mitigation Plan..." value={r.mitigationPlan} onChange={evt=>handleUpdateRisk(r.id, {mitigationPlan:evt.target.value})} disabled={!canManageRisks} />
                                            <span className="text-gray-500 block text-xs">Owner: {r.ownerId}</span>
                                        </td>
                                        <td className="px-3 py-2 text-center font-semibold">
                                            <RiskPill score={r.residualRiskScore} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.status} onChange={evt=>handleUpdateRisk(r.id, {status:evt.target.value as RiskStatus})} disabled={!canManageRisks}>
                                                <option>Open</option>
                                                <option>Mitigation in Progress</option>
                                                <option>Treated/Acceptable</option>
                                                <option>Closed</option>
                                            </select>
                                        </td>
                                        <td className="px-3 py-2">
                                            <input type="date" className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={r.reviewDate} onChange={evt=>handleUpdateRisk(r.id, {reviewDate:evt.target.value})} disabled={!canManageRisks} />
                                        </td>
                                        {canManageRisks && (
                                            <td className="px-3 py-2 space-x-2">
                                                <button className="text-red-600 text-xs hover:underline" onClick={() => handleDeleteRisk(r.id)}>Remove</button>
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

export default RiskRegisterPage;