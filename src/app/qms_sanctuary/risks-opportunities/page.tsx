 // src/app/qms_sanctuary/risks-opportunities/page.tsx

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import QMSLayout from '@/app/QMSLayout'; // The sanctuary main layout
import { useAuthContext } from '@/context/AuthContext'; // To access user mantle/role
import { RiskOpportunityCard } from '@/components/planning/RiskOpportunityCard'; // Component to display list items
import { RiskModal } from '@/components/planning/RiskModal'; // Modal for Create/Edit forms
import { fetchRisks } from '@/api/planning'; // Hypothetical API utility to fetch data

// Define the structure for a Risk/Opportunity item
interface RiskItem {
    id: string;
    title: string;
    type: 'Risk' | 'Opportunity';
    riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
    status: 'Open' | 'Mitigated' | 'Closed';
    updatedAt: string;
    createdBy: string;
}

const RisksOpportunitiesPage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [risks, setRisks] = useState<RiskItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRisk, setSelectedRisk] = useState<RiskItem | null>(null);

    // Mantles authorized to ADD/EDIT risk records (matches API POST/PUT rules)
    const canManageRisks = ['admin', 'Shepherd', 'Watchman'].includes(user?.role || '');

    const loadRisks = useCallback(async () => {
        if (!isAuthenticated) return;
        setIsLoading(true);
        try {
            // Placeholder: Call the secured API GET route
            const data = await fetchRisks(); 
            setRisks(data);
        } catch (error) {
            console.error("Failed to fetch Risk Ledger:", error);
            // Handle error state (e.g., set error message)
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadRisks();
    }, [loadRisks]);

    const handleOpenModal = (risk: RiskItem | null = null) => {
        setSelectedRisk(risk);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setSelectedRisk(null);
        setIsModalOpen(false);
        loadRisks(); // Reload data after successful submission/edit
    };

    if (!isAuthenticated) {
        return <QMSLayout title="Risks & Opportunities">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Planning Ledger.</div>
        </QMSLayout>;
    }

    return (
        <QMSLayout title="Risks & Opportunities (HLS 6.1)">
            <div className="p-6">
                <header className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Strategic Planning Ledger</h1>
                    {canManageRisks && (
                        <button
                            onClick={() => handleOpenModal()}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg shadow-lg transition duration-150"
                        >
                            + Consecrate New Risk/Opportunity
                        </button>
                    )}
                </header>

                {/* --- Risk List Display --- */}
                {isLoading ? (
                    <div className="text-center text-lg mt-10">Loading Risk Scrolls...</div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {risks.length === 0 ? (
                            <p className="col-span-full text-center text-gray-500">The Planning Ledger is empty. Begin strategic planning now.</p>
                        ) : (
                            risks.map(risk => (
                                <RiskOpportunityCard 
                                    key={risk.id} 
                                    risk={risk} 
                                    onEdit={() => handleOpenModal(risk)}
                                    canEdit={canManageRisks}
                                    onUpdate={loadRisks} // Function to re-fetch after D/U operation
                                />
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* --- Modals --- */}
            <RiskModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                initialData={selectedRisk}
            />

        </QMSLayout>
    );
};

export default RisksOpportunitiesPage;