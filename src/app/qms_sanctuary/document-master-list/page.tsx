// src/app/qms_sanctuary/document-master-list/page.tsx - CONSECRATED FOUNDATION

'use client';

import React, { useState, useEffect, useCallback } from "react";
import QMSLayout from '@/app/QMSLayout'; 
import { useAuthContext } from '@/context/AuthContext'; 
import Link from "next/link";
import HaloIndicator from "@/components/HaloIndicator";
import { PlusIcon, FileText, UploadCloud, CheckCircle } from 'lucide-react';

// Hypothetical Secured API utility functions for Documents
import { 
    fetchDocuments, 
    createDocument, 
    updateDocument, 
    deleteDocument 
} from '@/api/documents'; 

/* ---------- Types (HLS 7.5 / ISO 9001:7.5 Aligned) ---------- */

type DocumentType = "Policy" | "Procedure/SOP" | "Work Instruction (WI)" | "Form/Record" | "Manual";
type DocumentStatus = "Draft" | "Pending Approval" | "Active" | "Superseded" | "Obsolete";

interface Document {
    id: string; 
    docCode: string; // Unique Identifier (e.g., QMS-SOP-001)
    title: string;
    type: DocumentType;
    version: string; // e.g., "1.0", "Rev B"
    effectiveDate: string;
    reviewDate: string; // Next scheduled review date
    ownerId: string; // Foreign key to Personnel table
    status: DocumentStatus;
    filePath: string; // Secure path to the document file (PDF/Word)
    supersededBy: string | null; // Code of the newer document
}


const DocumentMasterListPage: React.FC = () => {
    const { isAuthenticated, user } = useAuthContext();
    const [documentList, setDocumentList] = useState<Document[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Authorization: Only roles responsible for QMS management or document control can manage records
    const canManageDocs = ['admin', 'Quality Manager', 'Document Controller'].includes(user?.role || '');

    // --- API Data Loading ---
    const loadDocuments = useCallback(async () => {
        if (!isAuthenticated) return;
        setIsLoading(true);
        try {
            const data = await fetchDocuments(); 
            // Assuming the API returns a structure like { documents: [...] }
            setDocumentList(data.documents);
            setError(null);
        } catch (err) {
            console.error("Error loading document master list:", err);
            setError("⚠️ Failed to load the Document Master List from the Sanctuary server.");
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadDocuments();
    }, [loadDocuments]);

    // --- API CRUD Handlers ---
    
    const handleAddDocument = async () => {
        if (!canManageDocs) return alert("Authorization denied.");

        try {
            const now = new Date().toISOString().slice(0, 10);
            const futureDate = new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().slice(0, 10);
            
            const newRecord: Omit<Document, "id"> = {
                docCode: `NEW-DOC-${Math.floor(Math.random() * 999)}`,
                title: "Draft Procedure Title",
                type: "Procedure/SOP",
                version: "0.1",
                effectiveDate: now,
                reviewDate: futureDate,
                ownerId: user?.id || 'System',
                status: "Draft",
                filePath: "/files/draft_temp.pdf",
                supersededBy: null,
            };
            
            await createDocument(newRecord);
            await loadDocuments(); 
        } catch (error) {
            console.error("Error adding document:", error);
            setError("Failed to add new document record.");
        }
    };

    const handleUpdateDocument = async (id: string, patch: Partial<Document>) => {
        if (!canManageDocs) return alert("Authorization denied.");

        // Optimistic update
        setDocumentList(prev => prev.map(d => (d.id === id ? { ...d, ...patch } : d)));

        try {
            await updateDocument(id, patch);
        } catch (error) {
            console.error("Error updating document:", error);
            setError("Failed to update record. State restored from server.");
            loadDocuments(); // Reload on error
        }
    };

    const handleDeleteDocument = async (id: string) => {
        if (!canManageDocs) return alert("Authorization denied.");
        if (!window.confirm("Permanently remove this document record? Ensure no dependent documents link to it.")) return;

        try {
            await deleteDocument(id); 
            await loadDocuments();
        } catch (error) {
            setError("Failed to delete document record.");
        }
    };

    // --- UI Helpers ---

    const StatusPill = ({ status }: { status: DocumentStatus }) => {
        let color = 'bg-gray-100 text-gray-800';
        if (status === 'Active') color = 'bg-green-100 text-green-800';
        if (status === 'Draft' || status === 'Pending Approval') color = 'bg-amber-100 text-amber-800';
        if (status === 'Superseded' || status === 'Obsolete') color = 'bg-red-100 text-red-800';
        
        return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{status}</span>;
    };


    // --- UI Rendering ---

    if (!isAuthenticated) {
        return <QMSLayout title="Document Master List">
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Document Master List.</div>
        </QMSLayout>;
    }

    return (
        <QMSLayout title="Document Master List (HLS 7.5)">
            <main className="p-8 space-y-6 max-w-full mx-auto">
                <header className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">📜 Document Master List</h1>
                    <HaloIndicator day={7} />
                </header>

                <p className="text-gray-700">
                    The single, authoritative list of all current QMS documentation, procedures, forms, and policies. Tracking revision status and effective dates (HLS 7.5).
                </p>

                {error && (
                    <div className="p-3 bg-red-100 text-red-800 border border-red-300 rounded">
                        <strong>{error}</strong>
                    </div>
                )}
                
                <div className="flex flex-wrap gap-3 mb-4">
                    {canManageDocs && (
                        <button
                            className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 shadow-md transition flex items-center gap-2"
                            onClick={handleAddDocument}
                        >
                            <PlusIcon size={16} /> Add New Document
                        </button>
                    )}
                    
                    <Link href="/qms_sanctuary" className="text-sm underline text-blue-700 hover:text-blue-900 self-center">
                        ← Back to QMS Sanctuary
                    </Link>
                </div>

                {isLoading ? (
                    <div className="text-center p-10 text-lg">Loading the Scrolls of Documentation...</div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm">
                        <table className="min-w-full text-xs md:text-sm">
                            <thead className="bg-gray-50 text-left">
                                <tr>
                                    <th className="px-3 py-2">Code / Title</th>
                                    <th className="px-3 py-2">Type</th>
                                    <th className="px-3 py-2">Version</th>
                                    <th className="px-3 py-2">Effective Date</th>
                                    <th className="px-3 py-2 text-amber-600">Next Review</th>
                                    <th className="px-3 py-2">Status</th>
                                    {canManageDocs && <th className="px-3 py-2">Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {documentList.map((d) => (
                                    <tr key={d.id} className="border-t hover:bg-gray-50 transition">
                                        <td className="px-3 py-2 font-semibold">
                                            {d.docCode}
                                            <input className="w-full border rounded px-1 text-xs disabled:bg-gray-100 mt-1 font-normal" value={d.title} onChange={evt=>handleUpdateDocument(d.id, {title:evt.target.value})} disabled={!canManageDocs} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={d.type} onChange={evt=>handleUpdateDocument(d.id, {type:evt.target.value as DocumentType})} disabled={!canManageDocs}>
                                                <option>Policy</option>
                                                <option>Procedure/SOP</option>
                                                <option>Work Instruction (WI)</option>
                                                <option>Form/Record</option>
                                                <option>Manual</option>
                                            </select>
                                        </td>
                                        <td className="px-3 py-2">
                                            <input className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={d.version} onChange={evt=>handleUpdateDocument(d.id, {version:evt.target.value})} disabled={!canManageDocs} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <input type="date" className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={d.effectiveDate} onChange={evt=>handleUpdateDocument(d.id, {effectiveDate:evt.target.value})} disabled={!canManageDocs} />
                                        </td>
                                        <td className="px-3 py-2 text-amber-700">
                                            <input type="date" className="w-full border rounded px-1 text-xs disabled:bg-gray-100" value={d.reviewDate} onChange={evt=>handleUpdateDocument(d.id, {reviewDate:evt.target.value})} disabled={!canManageDocs} />
                                        </td>
                                        <td className="px-3 py-2">
                                            <select className="border rounded px-1 py-1 text-xs disabled:bg-gray-100" value={d.status} onChange={evt=>handleUpdateDocument(d.id, {status:evt.target.value as DocumentStatus})} disabled={!canManageDocs}>
                                                <option>Draft</option>
                                                <option>Pending Approval</option>
                                                <option>Active</option>
                                                <option>Superseded</option>
                                                <option>Obsolete</option>
                                            </select>
                                        </td>
                                        {canManageDocs && (
                                            <td className="px-3 py-2 space-x-2">
                                                <a href={d.filePath} target="_blank" rel="noopener noreferrer" className="text-green-600 text-xs hover:underline flex items-center gap-1"><FileText size={12} /> View</a>
                                                <button className="text-red-600 text-xs hover:underline" onClick={() => handleDeleteDocument(d.id)}>Remove</button>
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

export default DocumentMasterListPage;