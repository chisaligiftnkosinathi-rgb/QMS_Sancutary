 // src/app/qms_sanctuary/quality-objectives/page.tsx

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import QMSLayout from '@/app/QMSLayout'; // The sanctuary main layout
import { useAuthContext } from '@/context/AuthContext'; // To access user mantle/role
import { ObjectiveCard } from '@/components/planning/ObjectiveCard'; // Component to display list items
import { ObjectiveModal } from '@/components/planning/ObjectiveModal'; // Modal for Create/Edit forms
import { fetchObjectives } from '@/api/planning'; // Hypothetical API utility to fetch data

// Define the structure for a Quality Objective item
interface ObjectiveItem {
    id: string;
    title: string;
    targetValue: number | string;
    targetDate: string;
    responsibleMantle: string;
    status: 'Proposed' | 'In Progress' | 'Achieved' | 'Deferred';
    progress: number; // Percentage complete
    updatedAt: string;
}

const QualityObjectivesPage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [objectives, setObjectives] = useState<ObjectiveItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedObjective, setSelectedObjective] = useState<ObjectiveItem | null>(null);

    // Mantles authorized to ADD/EDIT objectives (matches API POST/PUT rules)
    const canManageObjectives = ['admin', 'Shepherd', 'Watchman'].includes(user?.role || '');

    const loadObjectives = useCallback(async () => {
        if (!isAuthenticated) return;
        setIsLoading(true);
        try {
            // Placeholder: Call the secured API GET route
            const data = await fetchObjectives(); 
            setObjectives(data);
        } catch (error) {
            console.error("Failed to fetch Objectives Ledger:", error);
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadObjectives();
    }, [loadObjectives]);

    const handleOpenModal = (objective: ObjectiveItem | null = null) => {
        setSelectedObjective(objective);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setSelectedObjective(null);
        setIsModalOpen(false);
        loadObjectives(); // Reload data after successful submission/edit
    };

    if (!isAuthenticated) {
        return <QMSLayout title="Quality Objectives">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Planning Ledger.</div>
        </QMSLayout>;
    }

    return (
        <QMSLayout title="Quality Objectives (HLS 6.2)">
            <div className="p-6">
                <header className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Quality Objectives Register</h1>
                    {canManageObjectives && (
                        <button
                            onClick={() => handleOpenModal()}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg shadow-lg transition duration-150"
                        >
                            + Consecrate New Objective
                        </button>
                    )}
                </header>

                {/* --- Objectives List Display --- */}
                {isLoading ? (
                    <div className="text-center text-lg mt-10">Loading Objective Scrolls...</div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {objectives.length === 0 ? (
                            <p className="col-span-full text-center text-gray-500">No Quality Objectives defined. Begin goal setting now.</p>
                        ) : (
                            objectives.map(objective => (
                                <ObjectiveCard 
                                    key={objective.id} 
                                    objective={objective} 
                                    onEdit={() => handleOpenModal(objective)}
                                    canEdit={canManageObjectives}
                                    onUpdate={loadObjectives} // Function to re-fetch after D/U operation
                                />
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* --- Modals --- */}
            <ObjectiveModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                initialData={selectedObjective}
            />

        </QMSLayout>
    );
};

export default QualityObjectivesPage;