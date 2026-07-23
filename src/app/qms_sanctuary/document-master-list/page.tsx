// src/app/qms_sanctuary/document-master-list/page.tsx - CONSECRATED FOUNDATION

'use client';

import React, { useState, useEffect, useCallback } from "react";
import { useAuthContext } from '@/context/AuthContext'; 
import Link from "next/link";
import HaloIndicator from "@/components/HaloIndicator";
import { PlusIcon, FileText } from 'lucide-react';

// Import Domain Capabilities and Infrastructure
import { firestoreDocumentProjector, ProjectedDocument } from '@/infrastructure/projectors/FirestoreDocumentProjector';
import { echoLedger } from '@/domain/echo-ledger';
import { draftDocument } from '@/application/capabilities/documentControl/draftDocument';
import { submitDocument } from '@/application/capabilities/documentControl/submitDocument';
import { approveDocument } from '@/application/capabilities/documentControl/approveDocument';
import { publishDocument } from '@/application/capabilities/documentControl/publishDocument';

// Register projector on file load so it's attached to the ledger
if (!(echoLedger as any).hasDocumentProjector) {
    echoLedger.registerProjector(firestoreDocumentProjector);
    (echoLedger as any).hasDocumentProjector = true;
}

export default function DocumentMasterListPage() {
    const { isAuthenticated, user } = useAuthContext();
    const [documentList, setDocumentList] = useState<ProjectedDocument[]>([]);
    const [message, setMessage] = useState<string | null>(null);

    const canManageDocs = ['admin', 'Quality Manager', 'Document Controller'].includes(user?.role || '');

    const refreshList = useCallback(() => {
        setDocumentList([...firestoreDocumentProjector.getAllDocuments()]);
    }, []);

    useEffect(() => {
        // Initial load
        refreshList();
    }, [refreshList]);

    // --- Capability Handlers ---
    
    const handleDraftDocument = async () => {
        if (!canManageDocs) return alert("Authorization denied.");

        const result = await draftDocument.execute({
            actorId: user?.id || 'sys',
            organizationId: 'org_703',
            timestamp: Date.now(),
            source: 'web',
            idempotencyKey: `req_draft_${Date.now()}`,
            payload: {
                title: "New Standard Operating Procedure",
                type: "Procedure/SOP",
                ownerId: user?.id || 'sys',
                contentUri: "/files/draft_temp.pdf"
            }
        });

        if (result.success) {
            setMessage(`Document Drafted: ${result.aggregateId}`);
            refreshList();
        } else {
            setMessage(`Error drafting: ${result.error?.message}`);
        }
    };

    const handleSubmitDocument = async (id: string) => {
        const result = await submitDocument.execute({
            actorId: user?.id || 'sys',
            organizationId: 'org_703',
            timestamp: Date.now(),
            source: 'web',
            idempotencyKey: `req_submit_${Date.now()}`,
            payload: { documentId: id }
        });
        
        if (result.success) {
            setMessage(`Document Submitted: ${result.aggregateId}`);
            refreshList();
        } else {
             setMessage(`Error: ${result.error?.message}`);
        }
    };

    const handleApproveDocument = async (id: string) => {
        const result = await approveDocument.execute({
            actorId: user?.id || 'sys',
            organizationId: 'org_703',
            timestamp: Date.now(),
            source: 'web',
            idempotencyKey: `req_approve_${Date.now()}`,
            payload: { documentId: id }
        });
        
        if (result.success) {
            setMessage(`Document Approved: ${result.aggregateId}`);
            refreshList();
        } else {
            setMessage(`Error: ${result.error?.message}`);
        }
    };

    const handlePublishDocument = async (id: string) => {
        const now = new Date().toISOString().slice(0, 10);
        const nextYear = new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().slice(0, 10);
        
        const result = await publishDocument.execute({
            actorId: user?.id || 'sys',
            organizationId: 'org_703',
            timestamp: Date.now(),
            source: 'web',
            idempotencyKey: `req_publish_${Date.now()}`,
            payload: { 
                documentId: id,
                effectiveDate: now,
                reviewDate: nextYear
            }
        });
        
        if (result.success) {
            setMessage(`Document Published: ${result.aggregateId}`);
            refreshList();
        } else {
            setMessage(`Error: ${result.error?.message}`);
        }
    };

    // --- UI Rendering ---

    if (!isAuthenticated) {
        return (
            <div className="p-4 text-red-600">Access Restricted: Please log in to view the Document Master List.</div>
        );
    }

    return (
        <main className="p-8 space-y-6 max-w-full mx-auto">
            <header className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">📜 Document Master List</h1>
                <HaloIndicator day={7} />
            </header>

            <p className="text-gray-700">
                The single, authoritative list of all current QMS documentation. Managed by the AXIONYX Core Engine (HLS 7.5).
            </p>

            {message && (
                <div className="p-3 bg-blue-50 text-blue-800 border border-blue-200 rounded">
                    <strong>System Update: </strong>{message}
                </div>
            )}
            
            <div className="flex flex-wrap gap-3 mb-4">
                {canManageDocs && (
                    <button
                        className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 shadow-md transition flex items-center gap-2"
                        onClick={handleDraftDocument}
                    >
                        <PlusIcon size={16} /> Draft New Document
                    </button>
                )}
                
                <Link href="/qms_sanctuary" className="text-sm underline text-blue-700 hover:text-blue-900 self-center">
                    ← Back to QMS Sanctuary
                </Link>
            </div>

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
                            {canManageDocs && <th className="px-3 py-2">Lifecycle Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {documentList.map((d) => (
                            <tr key={d.id} className="border-t hover:bg-gray-50 transition">
                                <td className="px-3 py-2 font-semibold">
                                    {d.docCode}
                                    <div className="text-gray-500 font-normal mt-1">{d.title}</div>
                                </td>
                                <td className="px-3 py-2">{d.type}</td>
                                <td className="px-3 py-2">{d.version}</td>
                                <td className="px-3 py-2">{d.effectiveDate || '-'}</td>
                                <td className="px-3 py-2 text-amber-700">{d.reviewDate || '-'}</td>
                                <td className="px-3 py-2">
                                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                        {d.status}
                                    </span>
                                </td>
                                {canManageDocs && (
                                    <td className="px-3 py-2 space-x-2">
                                        {d.status === 'Draft' && (
                                            <button className="text-blue-600 font-semibold text-xs hover:underline" onClick={() => handleSubmitDocument(d.id)}>Submit</button>
                                        )}
                                        {d.status === 'Pending Approval' && (
                                            <button className="text-amber-600 font-semibold text-xs hover:underline" onClick={() => handleApproveDocument(d.id)}>Approve</button>
                                        )}
                                        {d.status === 'Approved' && (
                                            <button className="text-green-600 font-semibold text-xs hover:underline" onClick={() => handlePublishDocument(d.id)}>Publish</button>
                                        )}
                                    </td>
                                )}
                            </tr>
                        ))}
                        {documentList.length === 0 && (
                            <tr><td colSpan={7} className="text-center p-4 text-gray-500">No documents found. Start by drafting one.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </main>
    );
}