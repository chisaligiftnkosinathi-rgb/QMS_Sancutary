// src/app/qms_sanctuary/personnel/page.tsx - CONSECRATED VERSION

'use client'; 

import React, { useState, useEffect, useCallback } from "react";
import QMSLayout from '@/app/QMSLayout'; 
import { useAuthContext } from '@/context/AuthContext'; 

// Hypothetical Secured API utility functions for Personnel
import { 
    fetchPersonnel, 
    createPersonnel, 
    updatePersonnel, 
    deletePersonnel 
} from '@/api/personnel'; 

/* ---------- Types (Aligned with Secured API/Database Schema) ---------- */

type CompetenceLevel = "Low" | "Medium" | "High" | "Expert";
type PersonnelRole = "Quality Manager" | "Analyst" | "Technician" | "Shepherd" | "Admin";
type Authorization = "Signatory" | "Testing" | "Calibration" | "Training" | "None";

interface Personnel {
    id: string; // API generated ID
    name: string;
    role: PersonnelRole;
    auth: Authorization;
    competence: CompetenceLevel;
    email: string; // Essential for system login/notifications
    status: "Active" | "Inactive" | "On Leave";
    createdAt?: string; 
    updatedAt?: string; 
}

/* ---------- Personnel Page (Refactored to use API and Auth) ---------- */

const PersonnelPage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [personnel, setPersonnel] = useState<Personnel[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Authorization: Only quality management roles can manage personnel records
    const canManagePersonnel = ['admin', 'Quality Manager', 'Shepherd'].includes(user?.role || '');

    // --- API Data Loading ---
    const loadPersonnel = useCallback(async () => {
        if (!isAuthenticated) return;
        setIsLoading(true);
        try {
            const data = await fetchPersonnel(); 
            setPersonnel(data.personnel);
            setError(null);
        } catch (err) {
            console.error("Error loading personnel:", err);
            setError("⚠️ Failed to load the Personnel Register from the Sanctuary server.");
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadPersonnel();
    }, [loadPersonnel]);

    // --- API CRUD Handlers ---
    
    const handleAddPersonnel = async () => {
        if (!canManagePersonnel) return alert("Authorization denied.");

        const now = new Date();
        const newRecord: Omit<Personnel, "id"> = {
            name: "New Person",
            role: "Technician",
            auth: "None",
            competence: "Low",
            email: "default@example.com",
            status: "Active",
            createdAt: now.toISOString(),
            updatedAt: now.toISOString(),
        };

        try {
            await createPersonnel(newRecord);
            await loadPersonnel();
        } catch (err) {
            setError("Failed to add new personnel record.");
        }
    };

    const handleUpdatePersonnel = async (id: string, patch: Partial<Personnel>) => {
        if (!canManagePersonnel) return alert("Authorization denied.");

        // Optimistic update
        setPersonnel(prev => prev.map(p => (p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p)));

        try {
            await updatePersonnel(id, patch);
        } catch (error) {
            console.error("Error updating personnel:", error);
            setError("Failed to update record. State restored from server.");
            loadPersonnel(); // Reload on error
        }
    };

    const handleDeletePersonnel = async (id: string) => {
        if (!canManagePersonnel) return alert("Authorization denied.");
        if (!window.confirm("Permanently remove this person's record? (Soft archive is preferred)")) return;

        try {
            await deletePersonnel(id); // Use soft-delete/archive in the real API implementation
            await loadPersonnel();
        } catch (error) {
            setError("Failed to delete personnel record.");
        }
    };

    // --- UI Rendering ---

    if (!isAuthenticated) {
        return <QMSLayout title="Personnel Register">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Personnel Register.</div>
        </QMSLayout>;
    }

    return (
        <QMSLayout title="Personnel Register (ISO 17025:6.2)">
            <main className="max-w-5xl mx-auto p-6 space-y-6">
                <header className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">👩‍🔬 Personnel Register</h1>
                    {canManagePersonnel && (
                        <button
                            onClick={handleAddPersonnel}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md"
                        >
                            + Add Person
                        </button>
                    )}
                </header>

                <p className="text-gray-700">
                    Personnel records are maintained for competence, training, and authorization (HLS 7.1).  
                    “Whatever you do, work heartily, as for the Lord and not for men.” — Colossians 3:23
                </p>

                {error && (
                    <div className="p-3 bg-red-100 text-red-800 border border-red-300 rounded">
                        <strong>{error}</strong>
                    </div>
                )}

                {isLoading ? (
                    <div className="text-center p-10 text-lg">Loading Personnel Rolls...</div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border shadow-sm">
                        <table className="min-w-full text-sm">
                            <thead className="bg-gray-50 text-left">
                                <tr>
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Authorization</th>
                                    <th className="px-4 py-3">Competence</th>
                                    <th className="px-4 py-3">Status</th>
                                    {canManagePersonnel && <th className="px-4 py-3">Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {personnel.map((p) => (
                                    <tr key={p.id} className="border-t hover:bg-gray-50">
                                        <td className="px-4 py-3 font-medium">
                                            <input value={p.name} onChange={e => handleUpdatePersonnel(p.id, { name: e.target.value })} disabled={!canManagePersonnel} className="w-full border rounded px-2 py-1 text-sm disabled:bg-gray-100" />
                                        </td>
                                        <td className="px-4 py-3">
                                            <select value={p.role} onChange={e => handleUpdatePersonnel(p.id, { role: e.target.value as PersonnelRole })} disabled={!canManagePersonnel} className="w-full border rounded px-2 py-1 text-sm disabled:bg-gray-100">
                                                <option>Quality Manager</option>
                                                <option>Analyst</option>
                                                <option>Technician</option>
                                                <option>Shepherd</option>
                                                <option>Admin</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-3">
                                            <input type="email" value={p.email} onChange={e => handleUpdatePersonnel(p.id, { email: e.target.value })} disabled={!canManagePersonnel} className="w-full border rounded px-2 py-1 text-sm disabled:bg-gray-100" />
                                        </td>
                                        <td className="px-4 py-3">
                                            <select value={p.auth} onChange={e => handleUpdatePersonnel(p.id, { auth: e.target.value as Authorization })} disabled={!canManagePersonnel} className="w-full border rounded px-2 py-1 text-sm disabled:bg-gray-100">
                                                <option>Signatory</option>
                                                <option>Testing</option>
                                                <option>Calibration</option>
                                                <option>Training</option>
                                                <option>None</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-3">
                                            <select value={p.competence} onChange={e => handleUpdatePersonnel(p.id, { competence: e.target.value as CompetenceLevel })} disabled={!canManagePersonnel} className="w-full border rounded px-2 py-1 text-sm disabled:bg-gray-100">
                                                <option>Low</option>
                                                <option>Medium</option>
                                                <option>High</option>
                                                <option>Expert</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-3">
                                            <select value={p.status} onChange={e => handleUpdatePersonnel(p.id, { status: e.target.value as Personnel["status"] })} disabled={!canManagePersonnel} className="w-full border rounded px-2 py-1 text-sm disabled:bg-gray-100">
                                                <option>Active</option>
                                                <option>Inactive</option>
                                                <option>On Leave</option>
                                            </select>
                                        </td>
                                        {canManagePersonnel && (
                                            <td className="px-4 py-3 flex space-x-2">
                                                <button onClick={() => handleUpdatePersonnel(p.id, {})} className="text-blue-600 hover:underline text-xs">Save</button>
                                                <button onClick={() => handleDeletePersonnel(p.id)} className="text-red-600 hover:underline text-xs">Delete</button>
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

export default PersonnelPage;