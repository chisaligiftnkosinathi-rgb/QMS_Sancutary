// src/app/qms_sanctuary/reference-material-register/page.tsx - CONSECRATED FOUNDATION

'use client';

import React, { useState, useEffect, useCallback } from "react";
import QMSLayout from '@/app/QMSLayout'; 
import { useAuthContext } from '@/context/AuthContext'; 
import Link from "next/link";
import HaloIndicator from "@/components/HaloIndicator";
import { PlusIcon, Trash2 } from 'lucide-react';

// Hypothetical Secured API utility functions for Reference Material
import { 
    fetchReferenceMaterials, 
    createReferenceMaterial, 
    updateReferenceMaterial, 
    deleteReferenceMaterial 
} from '@/api/reference-materials'; 

/* ---------- Types (ISO 17025:6.6 Aligned) ---------- */

type RMType = "Primary Standard" | "Certified Reference Material (CRM)" | "In-house Standard" | "Quality Control (QC)";
type RMStatus = "Active" | "Expired" | "Depleted" | "Discarded";

interface ReferenceMaterial {
    id: string; 
    rmIdentifier: string; // Unique QMS ID (e.g., RM-GLUC-001)
    name: string;
    type: RMType;
    supplier: string;
    lotNumber: string;
    certificatePath: string; // Link to the CoA document
    concentration: string; // Value + Unit (e.g., "100 mg/L")
    dateReceived: string;
    dateOpened: string | null;
    expirationDate: string;
    status: RMStatus;
    storageLocation: string; // e.g., Fridge -20C, Shelf A
    custodianId: string; // Personnel ID
}


const ReferenceMaterialRegisterPage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [rmList, setRmList] = useState<ReferenceMaterial[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Authorization: Only roles responsible for inventory/laboratory management can manage records
    const canManageRM = ['admin', 'Quality Manager', 'Laboratory Manager', 'Analyst'].includes(user?.role || '');

    // --- API Data Loading ---
    const loadReferenceMaterials = useCallback(async () => {
        if (!isAuthenticated) return;
        setIsLoading(true);
        try {
            const data = await fetchReferenceMaterials(); 
            // Assuming the API returns a structure like { materials: [...] }
            setRmList(data.materials);
            setError(null);
        } catch (err) {
            console.error("Error loading reference material register:", err);
            setError("⚠️ Failed to load the Reference Material Register from the Sanctuary server.");
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadReferenceMaterials();
    }, [loadReferenceMaterials]);

    // --- API CRUD Handlers ---
    
    const handleAddMaterial = async () => {
        if (!canManageRM) return alert("Authorization denied.");

        try {
            const now = new Date().toISOString().slice(0, 10);
            const futureDate = new Date(new Date().setFullYear(new Date().getFullYear() + 2)).toISOString().slice(0, 10);
            
            const newRecord: Omit<ReferenceMaterial, "id"> = {
                rmIdentifier: `RM-${Math.floor(Math.random() * 900) + 100}`,
                name: "New Standard/QC",
                type: "In-house Standard",
                supplier: "Vendor Name",
                lotNumber: "LOT-0000",
                certificatePath: "/certs/rm_coa_001.pdf",
                concentration: "1.000 g/L",
                dateReceived: now,
                dateOpened: null,
                expirationDate: futureDate,
                status: "Active",
                storageLocation: "Shelf Q",
                custodianId: user?.id || 'System',
            };
            
            await createReferenceMaterial(newRecord);
            await loadReferenceMaterials(); 
        } catch (error) {
            console.error("Error adding reference material:", error);
            setError("Failed to add new reference material record.");
        }
    };

    const handleUpdateMaterial = async (id: string, patch: Partial<ReferenceMaterial>) => {
        if (!canManageRM) return alert("Authorization denied.");

        // Optimistic update
        setRmList(prev => prev.map(r => (r.id === id ? { ...r, ...patch } : r)));

        try {
            await updateReferenceMaterial(id, patch);
        } catch (error) {
            console.error("Error updating reference material:", error);
            setError("Failed to update record. State restored from server.");
            loadReferenceMaterials(); // Reload on error
        }
    };

    const handleDeleteMaterial = async (id: string) => {
        if (!canManageRM) return alert("Authorization denied.");
        if (!window.confirm("Permanently delete this reference material record?")) return;

        try {
            await deleteReferenceMaterial(id); 
            await loadReferenceMaterials();
        } catch (error) {
            setError("Failed to delete reference material record.");
        }
    };

    // --- UI Helpers ---

    const StatusPill = ({ status, expDate }: { status: RMStatus, expDate: string }) => {
        let color = 'bg-gray-100 text-gray-800';
        
        // Override status if expired
        const today = new Date().toISOString().slice(0, 10);
        if (status === 'Active' && expDate < today) status = 'Expired';

        if (status === 'Active') color = 'bg-green-100 text-green-800';
        if (status === 'Expired') color = 'bg-red-100 text-red-800';
        if (status === 'Depleted') color = 'bg-yellow-100 text-yellow-800';
        
        return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{status}</span>;
    };


    // --- UI Rendering ---

    if (!isAuthenticated) {
        return <QMSLayout title="Reference Material Register">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Reference Material Register.</div>
        </QMSLayout>;
    }

    return (
        <QMSLayout title="Reference Material Register (ISO 17025:6.6)">
            <main className="p-8 space-y-6 max-w-full mx-auto">
                <header className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">🧪 Reference Material Register</h1>
                    <HaloIndicator day={7} />
                </header>

                <p className="text-gray-700">
                    Traceability records for all standards, Certified Reference Materials (CRMs), and Quality Control (QC) materials, ensuring validity and stability for testing.
                </p>

                {error && (
                    <div className="p-3 bg-red-100 text-red-800 border border-red-300 rounded">
                        <strong>{error}</strong>
                    </div>
                )}
                
                <div className="flex flex-wrap gap-3 mb-4">
                    {canManageRM && (
                        <button
                            className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 shadow-md transition flex items-center gap-2"
                            onClick={handleAddMaterial}
                        >
                            <PlusIcon size={16} /> Add Material
                        </button>
                    )}
                    
                    <Link href="/qms_sanctuary" className="text-sm underline text-blue-700 hover:text-blue-900 self-center">
                        ← Back to QMS Sanctuary
                    </Link>
                </div>

                {isLoading ? (
                    <div className="text-center p-10 text-lg">Loading Reference Materials Inventory...</div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm">
                        <table className="min-w-full text-xs md:text-sm">
                            <thead className="bg-gray-50 text-left">
                                <tr>
                                    <th className="px-3 py-2">ID / Lot No.</th>
                                    <th className="px-3 py-2">Name / Type</th>
                                    <th className="px-3 py-2">Concentration</th>
                                    <th className="px-3 py-2">Received</th>
                                    <th className="px-3 py-2 text-red-600">Expiration Date</th>
                                    <th className="px-3 py-2">Status</th>
                                    <th className="px-3 py-2">Location</th>
                                    {canManageRM && <th className="px-3 py-2">Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {rmList.map((r) => (
                                    <tr key={r.id} className="border-t hover:bg-green-50 transition">
                                        <td className="px-3 py-2 font-semibold">
                                            {r.rmIdentifier}
                                            <span className="text-gray-500 block text-xs">Lot: {r.lotNumber}</span>
                                        </td>
                                        <td className="px-3 py-2">
                                            <input className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={r.name} onChange={evt=>handleUpdateMaterial(r.id, {name:evt.target.value})} disabled={!canManageRM} />
                                            <span className="text-gray-500 block text-xs">{r.type}</span>
                                        </td>
                                        <td className="px-3 py-2">
                                             <input className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={r.concentration} onChange={evt=>handleUpdateMaterial(r.id, {concentration:evt.target.value})} disabled={!canManageRM} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <input type="date" className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={r.dateReceived} onChange={evt=>handleUpdateMaterial(r.id, {dateReceived:evt.target.value})} disabled={!canManageRM} />
                                        </td>
                                        <td className="px-3 py-2 text-red-600 font-semibold">
                                             <input type="date" className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={r.expirationDate} onChange={evt=>handleUpdateMaterial(r.id, {expirationDate:evt.target.value})} disabled={!canManageRM} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <StatusPill status={r.status} expDate={r.expirationDate} />
                                        </td>
                                        <td className="px-3 py-2">
                                             <input className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={r.storageLocation} onChange={evt=>handleUpdateMaterial(r.id, {storageLocation:evt.target.value})} disabled={!canManageRM} />
                                        </td>
                                        {canManageRM && (
                                            <td className="px-3 py-2 space-x-2">
                                                <a href={r.certificatePath} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-xs hover:underline">Cert</a>
                                                <button className="text-red-600 text-xs hover:underline" onClick={() => handleDeleteMaterial(r.id)}>Remove</button>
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

export default ReferenceMaterialRegisterPage;