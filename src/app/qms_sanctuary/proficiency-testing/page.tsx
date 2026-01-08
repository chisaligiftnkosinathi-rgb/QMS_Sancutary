// src/app/qms_sanctuary/proficiency-testing/page.tsx

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import QMSLayout from '@/app/QMSLayout'; // The sanctuary main layout
import { useAuthContext } from '@/context/AuthContext'; // To access user mantle/role
import { ProficiencyTestCard } from '@/components/qa/ProficiencyTestCard'; // Component to display list items
import { ProficiencyTestModal } from '@/components/qa/ProficiencyTestModal'; // Modal for Create/Edit forms
import { fetchProficiencyTests } from '@/api/qa'; // Hypothetical API utility to fetch data

// Define the structure for a Proficiency Test item (ISO 17025:7.7 fields)
interface ProficiencyTestItem {
    id: string;
    testName: string;
    providerName: string;
    testDate: string;
    resultStatus: 'Pass' | 'Fail' | 'Pending';
    capaLink: string | null; // Link to Corrective Action record if resultStatus is 'Fail'
    testMethod: string;
    updatedAt: string;
}

const ProficiencyTestingPage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [tests, setTests] = useState<ProficiencyTestItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTest, setSelectedTest] = useState<ProficiencyTestItem | null>(null);

    // Mantles authorized to ADD/EDIT tests (matches API POST/PUT rules)
    const canManageQA = ['admin', 'Shepherd', 'Watchman'].includes(user?.role || '');

    const loadTests = useCallback(async () => {
        if (!isAuthenticated) return;
        setIsLoading(true);
        try {
            // Placeholder: Call the secured API GET route
            const data = await fetchProficiencyTests(); 
            setTests(data.tests); // Assuming API returns { tests: [...] }
        } catch (error) {
            console.error("Failed to fetch Proficiency Ledger:", error);
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadTests();
    }, [loadTests]);

    const handleOpenModal = (test: ProficiencyTestItem | null = null) => {
        setSelectedTest(test);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setSelectedTest(null);
        setIsModalOpen(false);
        loadTests(); // Reload data after successful submission/edit
    };

    if (!isAuthenticated) {
        return <QMSLayout title="Proficiency Testing">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the QA Ledger.</div>
        </QMSLayout>;
    }

    return (
        <QMSLayout title="Proficiency Testing (ISO 17025:7.7)">
            <div className="p-6">
                <header className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Laboratory Competence Register</h1>
                    {canManageQA && (
                        <button
                            onClick={() => handleOpenModal()}
                            className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded-lg shadow-lg transition duration-150"
                        >
                            + Record New Test Result
                        </button>
                    )}
                </header>

                {/* --- Summary Section --- */}
                <div className="flex flex-wrap gap-4 mb-6 text-sm font-medium">
                    <span className="p-2 bg-gray-100 rounded-lg text-gray-800">Total Tests: {tests.length}</span>
                    <span className="p-2 bg-green-100 rounded-lg text-green-800">Passes: {tests.filter(t => t.resultStatus === 'Pass').length}</span>
                    <span className="p-2 bg-red-100 rounded-lg text-red-800">Failures: {tests.filter(t => t.resultStatus === 'Fail').length}</span>
                    <span className="p-2 bg-yellow-100 rounded-lg text-yellow-800">Needs CAPA: {tests.filter(t => t.resultStatus === 'Fail' && !t.capaLink).length}</span>
                </div>

                {/* --- Proficiency Test List Display --- */}
                {isLoading ? (
                    <div className="text-center text-lg mt-10">Loading QA Scrolls...</div>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-2">
                        {tests.length === 0 ? (
                            <p className="col-span-full text-center text-gray-500">No proficiency tests recorded. Ensure compliance is tracked.</p>
                        ) : (
                            tests.map(test => (
                                <ProficiencyTestCard 
                                    key={test.id} 
                                    test={test} 
                                    onEdit={() => handleOpenModal(test)}
                                    canEdit={canManageQA}
                                    onUpdate={loadTests} 
                                />
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* --- Modals --- */}
            <ProficiencyTestModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                initialData={selectedTest}
            />

        </QMSLayout>
    );
};

export default ProficiencyTestingPage;