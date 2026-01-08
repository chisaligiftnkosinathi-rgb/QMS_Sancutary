// src/app/qms_sanctuary/equipment/page.tsx - CONSECRATED VERSION

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import QMSLayout from '@/app/QMSLayout'; // The sanctuary main layout
import { useAuthContext } from '@/context/AuthContext'; // To access user mantle/role
// Assuming we create simple components instead of a monolithic table row:
import { EquipmentCard } from '@/components/resources/EquipmentCard'; 
import { EquipmentModal } from '@/components/resources/EquipmentModal'; 
import { fetchEquipment } from '@/api/resources'; // API utility to fetch data

// Define the structure for an Equipment item (Aligned with the Firebase model)
interface EquipmentItem {
    id: string;
    identifier: string; // Asset/Serial number
    name: string;
    description?: string;
    calibrationStatus: 'Calibrated' | 'Due' | 'Overdue' | 'Out of Service';
    lastCalibrationDate: string;
    nextCalibrationDate: string;
    measurementTraceability: string; 
    updatedAt: string;
}

const EquipmentPage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [equipmentList, setEquipmentList] = useState<EquipmentItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedEquipment, setSelectedEquipment] = useState<EquipmentItem | null>(null);

    // Mantles authorized to ADD/EDIT equipment (matches API POST/PUT rules)
    const canManageEquipment = ['admin', 'Shepherd', 'Watchman'].includes(user?.role || '');

    // Function to load data from the secured API
    const loadEquipment = useCallback(async () => {
        if (!isAuthenticated) {
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        try {
            // CALL SECURED API ROUTE INSTEAD OF LOCAL STORAGE
            const data = await fetchEquipment(); 
            setEquipmentList(data.equipment); // Assuming the API returns { equipment: [...] }
        } catch (error) {
            console.error("Failed to fetch Equipment Ledger:", error);
            // In a real app, handle user feedback on error
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadEquipment();
    }, [loadEquipment]);

    const handleOpenModal = (equipment: EquipmentItem | null = null) => {
        setSelectedEquipment(equipment);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setSelectedEquipment(null);
        setIsModalOpen(false);
        loadEquipment(); // Reload data after successful API interaction
    };

    if (!isAuthenticated) {
        return <QMSLayout title="Equipment Management">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Resources Ledger.</div>
        </QMSLayout>;
    }

    return (
        <QMSLayout title="Equipment Management (ISO 17025:6.4)">
            <div className="p-6">
                <header className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Resource Traceability Register</h1>
                    {/* Summary Section (Simplified for API-driven model) */}
                    <div className="flex gap-4 text-sm font-medium">
                        <span className="p-2 bg-green-100 rounded-lg text-green-800">Total: {equipmentList.length}</span>
                        <span className="p-2 bg-red-100 rounded-lg text-red-800">Overdue: {equipmentList.filter(e => e.calibrationStatus === 'Overdue').length}</span>
                    </div>
                    {canManageEquipment && (
                        <button
                            onClick={() => handleOpenModal()}
                            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg shadow-lg transition duration-150"
                        >
                            + Consecrate New Equipment
                        </button>
                    )}
                </header>

                {/* --- Equipment List Display --- */}
                {isLoading ? (
                    <div className="text-center text-lg mt-10">Loading Equipment Scrolls...</div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {equipmentList.length === 0 ? (
                            <p className="col-span-full text-center text-gray-500">No equipment registered in the secured ledger.</p>
                        ) : (
                            equipmentList.map(equipment => (
                                <EquipmentCard 
                                    key={equipment.id} 
                                    equipment={equipment} 
                                    onEdit={() => handleOpenModal(equipment)}
                                    canEdit={canManageEquipment}
                                    onUpdate={loadEquipment} 
                                />
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* --- Modals for Create/Edit/Maintenance --- */}
            <EquipmentModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                initialData={selectedEquipment}
            />
            {/* Note: Maintenance records should be managed either within the Modal 
                 or via dedicated sub-components connected to the Equipment/[id] endpoint. */}

        </QMSLayout>
    );
};

export default EquipmentPage;