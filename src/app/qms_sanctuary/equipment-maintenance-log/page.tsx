// src/app/qms_sanctuary/equipment-maintenance-log/page.tsx - CONSECRATED FOUNDATION

'use client';

import React, { useState, useEffect, useCallback } from "react";
import QMSLayout from '@/app/QMSLayout'; 
import { useAuthContext } from '@/context/AuthContext'; 
import Link from "next/link";
import HaloIndicator from "@/components/HaloIndicator";
import { PlusIcon, Trash2 } from 'lucide-react';

// Hypothetical Secured API utility functions
import { fetchEquipment } from '@/api/equipment'; // To resolve equipment names
import { 
    fetchMaintenanceRecords, 
    createMaintenanceRecord, 
    updateMaintenanceRecord, 
    deleteMaintenanceRecord 
} from '@/api/maintenance'; 

/* ---------- Types (ISO 17025:6.4.11 Aligned) ---------- */

type MaintenanceType = "Routine Service" | "Repair" | "Adjustment" | "Verification" | "Preventative";
type ServiceProvider = "Internal" | "External Certified";

interface MaintenanceRecord {
    id: string; 
    equipmentId: string; // Foreign key to Equipment Register
    equipmentTag: string; // Denormalized Asset Tag for quick display
    dateOfService: string;
    maintenanceType: MaintenanceType;
    serviceProvider: ServiceProvider;
    performedBy: string; // Technician/Engineer name (Internal or External)
    description: string; // Detailed description of work performed
    status: "Completed" | "Pending" | "Cancelled";
    cost: number | null;
    linkedDocuments: string[]; // e.g., Service Reports, Invoices
    outOfServicePeriod: { start: string | null; end: string | null }; // For tracking downtime
}

// Minimal Equipment Type for lookup
interface EquipmentLookup {
    id: string;
    qmsAssetTag: string;
    name: string;
}


const EquipmentMaintenanceLogPage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [maintenanceLog, setMaintenanceLog] = useState<MaintenanceRecord[]>([]);
    const [equipmentLookup, setEquipmentLookup] = useState<EquipmentLookup[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Authorization: Only roles responsible for infrastructure/maintenance can manage records
    const canManageMaintenance = ['admin', 'Quality Manager', 'Infrastructure Manager', 'Technician'].includes(user?.role || '');

    // --- API Data Loading ---
    const loadData = useCallback(async () => {
        if (!isAuthenticated) return;
        setIsLoading(true);
        try {
            // 1. Fetch Lookup Table (Equipment)
            const eqData = await fetchEquipment();
            setEquipmentLookup(eqData.equipment.map((e: any) => ({
                id: e.id,
                qmsAssetTag: e.qmsAssetTag,
                name: e.name,
            })));

            // 2. Fetch Maintenance Log
            const logData = await fetchMaintenanceRecords(); 
            setMaintenanceLog(logData.records);
            setError(null);
        } catch (err) {
            console.error("Error loading maintenance log:", err);
            setError("⚠️ Failed to load the Maintenance Log from the Sanctuary server.");
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // --- API CRUD Handlers ---
    
    const handleAddRecord = async () => {
        if (!canManageMaintenance) return alert("Authorization denied.");
        if (equipmentLookup.length === 0) return alert("Cannot add record: No equipment exists in the register.");

        try {
            const now = new Date().toISOString().slice(0, 10);
            const defaultEq = equipmentLookup[0];

            const newRecord: Omit<MaintenanceRecord, "id"> = {
                equipmentId: defaultEq.id,
                equipmentTag: defaultEq.qmsAssetTag,
                dateOfService: now,
                maintenanceType: "Routine Service",
                serviceProvider: "Internal",
                performedBy: user?.name || 'System',
                description: "New maintenance scheduled/performed.",
                status: "Pending",
                cost: 0,
                linkedDocuments: [],
                outOfServicePeriod: { start: null, end: null },
            };
            
            await createMaintenanceRecord(newRecord);
            await loadData();
        } catch (error) {
            console.error("Error adding maintenance record:", error);
            setError("Failed to add new maintenance record.");
        }
    };

    const handleUpdateRecord = async (id: string, patch: Partial<MaintenanceRecord>) => {
        if (!canManageMaintenance) return alert("Authorization denied.");

        // Optimistic update
        setMaintenanceLog(prev => prev.map(r => (r.id === id ? { ...r, ...patch } : r)));

        try {
            await updateMaintenanceRecord(id, patch);
        } catch (error) {
            console.error("Error updating maintenance record:", error);
            setError("Failed to update record. State restored from server.");
            loadData(); // Reload on error
        }
    };

    const handleRemoveRecord = async (id: string) => {
        if (!canManageMaintenance) return alert("Authorization denied.");
        if (!window.confirm("Permanently delete this maintenance record?")) return;

        try {
            await deleteMaintenanceRecord(id); 
            await loadData();
        } catch (error) {
            setError("Failed to delete maintenance record.");
        }
    };

    // --- UI Helpers ---

    const StatusPill = ({ status }: { status: MaintenanceRecord["status"] }) => {
        let color = 'bg-gray-100 text-gray-800';
        if (status === 'Completed') color = 'bg-green-100 text-green-800';
        if (status === 'Pending') color = 'bg-amber-100 text-amber-800';
        if (status === 'Cancelled') color = 'bg-red-100 text-red-800';
        return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{status}</span>;
    };

    const getEquipmentDisplay = (id: string) => {
        const eq = equipmentLookup.find(e => e.id === id);
        return eq ? `${eq.qmsAssetTag} - ${eq.name}` : 'Unknown Equipment';
    }


    // --- UI Rendering ---

    if (!isAuthenticated) {
        return <QMSLayout title="Equipment Maintenance Log">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Maintenance Log.</div>
        </QMSLayout>;
    }

    return (
        <QMSLayout title="Equipment Maintenance Log (ISO 17025:6.4.11)">
            <main className="p-8 space-y-6 max-w-full mx-auto">
                <header className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">🛠 Equipment Maintenance Log</h1>
                    <HaloIndicator day={7} />
                </header>

                <p className="text-gray-700">
                    Detailed record of all maintenance, service, repairs, and verifications performed on QMS controlled equipment.
                </p>

                {error && (
                    <div className="p-3 bg-red-100 text-red-800 border border-red-300 rounded">
                        <strong>{error}</strong>
                    </div>
                )}
                
                <div className="flex flex-wrap gap-3 mb-4">
                    {canManageMaintenance && (
                        <button
                            className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 shadow-md transition flex items-center gap-2"
                            onClick={handleAddRecord}
                            disabled={equipmentLookup.length === 0}
                        >
                            <PlusIcon size={16} /> Add Maintenance Record
                        </button>
                    )}
                    
                    <Link href="/qms_sanctuary/equipment-register" className="text-sm underline text-blue-700 hover:text-blue-900 self-center">
                        ← View Equipment Register
                    </Link>
                </div>

                {isLoading ? (
                    <div className="text-center p-10 text-lg">Loading Maintenance Scrolls...</div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm">
                        <table className="min-w-full text-xs md:text-sm">
                            <thead className="bg-gray-50 text-left">
                                <tr>
                                    <th className="px-3 py-2">Equipment</th>
                                    <th className="px-3 py-2">Date</th>
                                    <th className="px-3 py-2">Type</th>
                                    <th className="px-3 py-2">Service Description</th>
                                    <th className="px-3 py-2">Provider</th>
                                    <th className="px-3 py-2">Performed By</th>
                                    <th className="px-3 py-2">Status</th>
                                    {canManageMaintenance && <th className="px-3 py-2">Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {maintenanceLog.map((r) => (
                                    <tr key={r.id} className="border-t hover:bg-gray-50 transition">
                                        <td className="px-3 py-2 font-semibold">
                                            <select 
                                                className="w-full border rounded px-1 text-xs disabled:bg-gray-100" 
                                                value={r.equipmentId} 
                                                onChange={evt => handleUpdateRecord(r.id, { equipmentId: evt.target.value, equipmentTag: equipmentLookup.find(e => e.id === evt.target.value)?.qmsAssetTag || '' })} 
                                                disabled={!canManageMaintenance}
                                            >
                                                {equipmentLookup.map(eq => (
                                                    <option key={eq.id} value={eq.id}>{eq.qmsAssetTag} - {eq.name}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-3 py-2">
                                            <input type="date" className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={r.dateOfService} onChange={evt=>handleUpdateRecord(r.id, {dateOfService:evt.target.value})} disabled={!canManageMaintenance} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.maintenanceType} onChange={evt=>handleUpdateRecord(r.id, {maintenanceType:evt.target.value as MaintenanceType})} disabled={!canManageMaintenance}>
                                                <option>Routine Service</option>
                                                <option>Repair</option>
                                                <option>Adjustment</option>
                                                <option>Verification</option>
                                                <option>Preventative</option>
                                            </select>
                                        </td>
                                        <td className="px-3 py-2 text-xs">
                                            <textarea className="w-full border rounded px-1 text-xs disabled:bg-gray-100 resize-none" rows={2} value={r.description} onChange={evt=>handleUpdateRecord(r.id, {description:evt.target.value})} disabled={!canManageMaintenance} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.serviceProvider} onChange={evt=>handleUpdateRecord(r.id, {serviceProvider:evt.target.value as ServiceProvider})} disabled={!canManageMaintenance}>
                                                <option>Internal</option>
                                                <option>External Certified</option>
                                            </select>
                                        </td>
                                        <td className="px-3 py-2">
                                             <input className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={r.performedBy} onChange={evt=>handleUpdateRecord(r.id, {performedBy:evt.target.value})} disabled={!canManageMaintenance} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={r.status} onChange={evt=>handleUpdateRecord(r.id, {status:evt.target.value as MaintenanceRecord["status"]})} disabled={!canManageMaintenance}>
                                                <option>Completed</option>
                                                <option>Pending</option>
                                                <option>Cancelled</option>
                                            </select>
                                        </td>
                                        {canManageMaintenance && (
                                            <td className="px-3 py-2 space-x-2">
                                                {/* <button className="text-blue-600 text-xs hover:underline">Details</button> */}
                                                <button className="text-red-600 text-xs hover:underline" onClick={() => handleRemoveRecord(r.id)}>Remove</button>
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

export default EquipmentMaintenanceLogPage;