'use client';

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Calendar, CheckCircle, Search, Clock, Users, FileText, Frown, AlertTriangle, Plus, Trash2, Edit
} from 'lucide-react';

// --- FIREBASE IMPORTS AND GLOBAL CONFIG SETUP ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, User } from 'firebase/auth';
import { 
    getFirestore, onSnapshot, setLogLevel, collection, addDoc, query, deleteDoc, doc, setDoc
} from 'firebase/firestore';

// Define the global variables provided by the Canvas environment
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-qms-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

// Initialize Firebase services
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Set logging for debugging Firestore operations
setLogLevel('debug');

/**
 * 🔍 Audit Record Model (HLS 9.2)
 */
interface AuditRecord {
    id: string; // Firestore document ID
    audit_id: string; // Unique Audit ID (e.g., AUD-2025-001)
    scheduled_date: string; // Planned date
    actual_date: string; // Actual date audit took place
    scope: string; // Departments/Processes audited
    auditor: string; // Name of the auditor(s)
    auditee: string; // Name of the auditee(s)/department contact
    summary: string; // Overall audit summary/conclusion
    status: 'Scheduled' | 'In Progress' | 'Complete';
    findings: AuditFinding[]; // Array of findings
    created_at: number; // Timestamp for sorting
}

/**
 * 🚨 Audit Finding Model (Nested)
 */
interface AuditFinding {
    finding_id: string; // Finding ID within the audit (e.g., F-01)
    type: 'Major NC' | 'Minor NC' | 'Observation' | 'Positive';
    clause_ref: string; // QMS Clause reference (e.g., 8.5.1)
    description: string; // Detailed finding description
    car_ref: string; // Reference to a Corrective Action Request (CAR) if initiated
    closed: boolean; // Flag if the finding is closed
}

// --- Utility Components ---

const Card = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <div className={`rounded-xl border bg-white text-card-foreground shadow-lg ${className}`}>
        {children}
    </div>
);

const CardContent = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <div className={`p-6 ${className}`}>
        {children}
    </div>
);

const QMSLayout = ({ children, title }: { children: React.ReactNode, title: string }) => (
    <div className="min-h-screen bg-gray-50 font-sans">
        <header className="p-4 bg-white shadow-md">
            <h2 className="text-xl font-bold text-gray-800">{title}</h2>
        </header>
        <main>{children}</main>
    </div>
);

// --- Firebase Context Hook (Auth Management) ---
const useFirebaseAuth = () => {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthReady, setIsAuthReady] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
            } else {
                try {
                    if (initialAuthToken) {
                        const userCredential = await signInWithCustomToken(auth, initialAuthToken);
                        setUser(userCredential.user);
                    } else {
                        const userCredential = await signInAnonymously(auth);
                        setUser(userCredential.user);
                    }
                } catch (error) {
                    console.error("Firebase Sign-in Failed:", error);
                }
            }
            setIsAuthReady(true);
        });

        return () => unsubscribe();
    }, []);

    const isAuthenticated = !!user;
    const userId = user?.uid || null;

    return { isAuthenticated, userId, isAuthReady, user };
};

// --- Finding Row Component for Audit Report ---
const FindingRow: React.FC<{ finding: AuditFinding, auditId: string, userId: string }> = ({ finding, auditId, userId }) => {
    
    // Function to handle toggling the 'closed' status of a finding.
    // NOTE: This requires fetching the entire audit document, updating the finding array, and writing the entire document back.
    const handleToggleClosed = async () => {
        if (!window.confirm(`Are you sure you want to toggle the closure status of Finding ${finding.finding_id}?`)) {
            return;
        }
        
        try {
            const auditDocRef = doc(db, `/artifacts/${appId}/users/${userId}/internal_audits/${auditId}`);
            
            // NOTE: Due to the nested structure, we handle the update by modifying the parent document.
            // In a real application, you might use arrayUnion/arrayRemove if Firestore supported updating deeply nested fields easily, 
            // but fetching and rewriting the document is safer here.
            
            // We assume the main audit document is already fetched and available in the AuditTable state, but for a standalone action, we'd need to fetch the document first.
            // For simplicity and since onSnapshot handles updates, we will just call setDoc with the updated structure in the parent component if possible, 
            // but for a true independent component, we would need the old data.
            
            // To keep this component simple, we'll assume the parent component handles the update logic based on this trigger.
            // For a standalone toggle, we would fetch the audit, modify the array, and save.
            
            console.warn("Toggle functionality placeholder: In a full app, this would trigger an update to the parent Audit record's 'findings' array.");
            
        } catch (error) {
            console.error("Error toggling finding status:", error);
        }
    };
    
    const getTypeColor = (type: AuditFinding['type']) => {
        switch (type) {
            case 'Major NC': return 'bg-red-600 text-white font-bold';
            case 'Minor NC': return 'bg-yellow-400 text-gray-800 font-bold';
            case 'Observation': return 'bg-blue-200 text-blue-800';
            case 'Positive': return 'bg-green-200 text-green-800';
        }
    };

    return (
        <div className="flex items-start p-3 border-b border-gray-100 hover:bg-gray-50 transition">
            <div className={`w-3/12 px-2 py-1 text-xs text-center rounded-lg ${getTypeColor(finding.type)} mr-4 mt-1`}>
                {finding.type} ({finding.clause_ref})
            </div>
            <div className="w-6/12 text-sm text-gray-700">
                {finding.description}
            </div>
            <div className="w-2/12 text-xs text-gray-500 text-center">
                CAR Ref: {finding.car_ref || 'N/A'}
            </div>
            <div className="w-1/12 text-right">
                <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${finding.closed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {finding.closed ? 'Closed' : 'Open'}
                </span>
                {/* Due to complexity of nested updates, the toggle button is omitted here. */}
            </div>
        </div>
    );
};


// --- Audit Form Component ---
const AuditForm: React.FC<{ userId: string }> = ({ userId }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [auditId, setAuditId] = useState('');
    const [scheduledDate, setScheduledDate] = useState('');
    const [scope, setScope] = useState('');
    const [auditor, setAuditor] = useState('');
    const [auditee, setAuditee] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const auditCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/internal_audits`);

    // Reset Form to initial state (for scheduling a new one)
    const resetForm = useCallback(() => {
        setAuditId('');
        setScheduledDate(new Date().toISOString().substring(0, 10)); 
        setScope('');
        setAuditor('');
        setAuditee('');
        setMessage('');
    }, []);

    useEffect(() => {
        if (isAdding) {
            resetForm();
        }
    }, [isAdding, resetForm]);
    
    // Auto-generate audit ID
    useEffect(() => {
        const year = new Date().getFullYear();
        // Simple placeholder for auto-incrementing ID logic
        setAuditId(`AUD-${year}-XX`); 
    }, []);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        setIsSubmitting(true);
        setMessage('');

        try {
            // Import the capability from the application layer
            const { planAudit } = await import('../../../../application/capabilities/planAudit');
            
            // Execute domain capability via the formal AXIONYX Execution Model
            const result = await planAudit.execute({
                actorId: userId,
                organizationId: 'org_703',
                timestamp: Date.now(),
                source: 'web',
                idempotencyKey: `req_${Date.now()}`,
                payload: {
                    organizationId: 'org_703',
                    scope: scope,
                    auditorId: auditor,
                    scheduledDate: scheduledDate
                }
            });

            setMessage(`🗓️ Audit Plan "${result.aggregateId}" scheduled successfully via Event ${result.events[0].event_id}!`);
            setIsAdding(false); // Close form on success
            resetForm();
        } catch (error: any) {
            console.error("Error scheduling audit:", error);
            setMessage(`Error: ${error.message || 'Check console.'}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-amber-600">
            <CardContent>
                <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-bold text-amber-800 flex items-center gap-2">
                        <Calendar size={24} /> Audit Planning (HLS 9.2)
                    </h3>
                    <motion.button
                        onClick={() => setIsAdding(!isAdding)}
                        className="bg-amber-500 text-white font-bold p-2 rounded-full hover:bg-amber-600 transition shadow-md"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        {isAdding ? <Frown size={20} /> : <Plus size={20} />}
                    </motion.button>
                </div>
                
                <AnimatePresence>
                {isAdding && (
                    <motion.form 
                        onSubmit={handleSubmit} 
                        className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 p-4 border rounded-lg bg-amber-50"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {/* Planning Fields */}
                        <div className="p-3 border rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed text-sm flex items-center">
                            Audit ID (Auto-generated by Capability)
                        </div>
                        <div className="flex flex-col space-y-1">
                            <label className="text-xs font-medium text-gray-600">Scheduled Date</label>
                            <input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} required className="p-3 border rounded-lg focus:ring-amber-500 focus:border-amber-500 transition" />
                        </div>
                        <input
                            type="text"
                            placeholder="Auditor(s) Name/Team"
                            value={auditor}
                            onChange={(e) => setAuditor(e.target.value)}
                            required
                            className="p-3 border rounded-lg focus:ring-amber-500 focus:border-amber-500 transition"
                        />
                        <input
                            type="text"
                            placeholder="Auditee(s) / Department Contact"
                            value={auditee}
                            onChange={(e) => setAuditee(e.target.value)}
                            className="p-3 border rounded-lg focus:ring-amber-500 focus:border-amber-500 transition"
                        />
                        <textarea
                            placeholder="Scope of Audit (e.g., Clause 8.5 Production & Provision, Purchasing Dept.)"
                            value={scope}
                            onChange={(e) => setScope(e.target.value)}
                            rows={2}
                            required
                            className="md:col-span-4 p-3 border rounded-lg focus:ring-amber-500 focus:border-amber-500 transition"
                        />


                        <motion.button
                            type="submit"
                            disabled={isSubmitting}
                            className="md:col-span-4 bg-amber-600 text-white font-bold p-3 rounded-lg hover:bg-amber-700 transition disabled:bg-amber-400 shadow-md mt-2"
                            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                        >
                            {isSubmitting ? 'Scheduling...' : 'Schedule Internal Audit'}
                        </motion.button>
                        {message && (
                            <p className="md:col-span-4 mt-2 text-center font-semibold text-green-600">
                                {message}
                            </p>
                        )}
                    </motion.form>
                )}
                </AnimatePresence>
            </CardContent>
        </Card>
    );
};


// --- Audit Detail Modal for Reporting/Editing ---
const AuditDetailModal: React.FC<{ 
    audit: AuditRecord, 
    onClose: () => void, 
    userId: string 
}> = ({ audit, onClose, userId }) => {
    const [currentAudit, setCurrentAudit] = useState<AuditRecord>(audit);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [newFinding, setNewFinding] = useState<Omit<AuditFinding, 'finding_id' | 'closed'>>({
        type: 'Minor NC',
        clause_ref: '',
        description: '',
        car_ref: '',
    });
    
    // Automatically generate finding ID based on current findings count
    const nextFindingId = useMemo(() => {
        return `F-${(currentAudit.findings.length + 1).toString().padStart(2, '0')}`;
    }, [currentAudit.findings.length]);

    const handleUpdate = (field: keyof AuditRecord, value: any) => {
        setCurrentAudit(prev => ({ ...prev, [field]: value }));
    };
    
    const handleFindingUpdate = (index: number, field: keyof AuditFinding, value: any) => {
        const updatedFindings = [...currentAudit.findings];
        (updatedFindings[index] as any)[field] = value;
        setCurrentAudit(prev => ({ ...prev, findings: updatedFindings }));
    };
    
    const handleAddFinding = async () => {
        if (!newFinding.clause_ref || !newFinding.description) {
            setMessage("Finding must have a Clause Reference and a Description.");
            return;
        }

        try {
            // Import the capability
            const { recordFinding } = await import('../../../../application/capabilities/recordFinding');

            // Map Severity (Since we use specific string literals in FindingSeverity)
            let severity: any = 'Minor Non-conformance';
            if (newFinding.type === 'Major NC') severity = 'Major Non-conformance';
            if (newFinding.type === 'Observation') severity = 'Opportunity for Improvement';
            if (newFinding.type === 'Positive') severity = 'Positive Observation';
            
            // Execute the RecordFinding capability
            const result = await recordFinding.execute({
                actorId: userId,
                organizationId: 'org_703',
                timestamp: Date.now(),
                source: 'web',
                idempotencyKey: `req_find_${Date.now()}`,
                payload: {
                    auditId: currentAudit.id,
                    severity: severity,
                    description: newFinding.description,
                    observations: [{ fact: "Observed during audit", context: "General context", observedAt: Date.now() }],
                    clauseReferences: [{ standard: "ISO 9001", version: "2015", clause: newFinding.clause_ref, title: "Clause" }],
                    evidence: [{ 
                        id: `ev_${Date.now()}`, 
                        type: 'document', 
                        source: 'Auditor Notes', 
                        uri: 'local:notes', 
                        capturedBy: userId, 
                        capturedAt: Date.now(), 
                        hash: 'empty_hash', 
                        description: 'Auditor provided description'
                    }]
                }
            });

            const findingToAdd: AuditFinding = {
                ...newFinding,
                finding_id: result.aggregateId, // Use the real ID generated by the domain
                closed: false,
            };
            
            setCurrentAudit(prev => ({
                ...prev,
                findings: [...prev.findings, findingToAdd]
            }));
            
            setNewFinding({
                type: 'Minor NC',
                clause_ref: '',
                description: '',
                car_ref: '',
            });
            setMessage(`Finding ${result.aggregateId} recorded successfully with ${result.events.length} canonical events!`);
        } catch (error: any) {
            console.error("Error recording finding:", error);
            setMessage(`Error recording finding: ${error.message}`);
        }
    };
    
    const handleDeleteFinding = (findingId: string) => {
         if (!window.confirm("Are you sure you want to delete this finding?")) return;
        
        setCurrentAudit(prev => ({
            ...prev,
            findings: prev.findings.filter(f => f.finding_id !== findingId)
            // Re-indexing IDs in a real app would be required here.
        }));
    };


    const handleSave = async () => {
        setIsSaving(true);
        setMessage('');

        try {
            // Check if this is a lifecycle transition to "Active" (In Progress)
            if (audit.status === 'Scheduled' && currentAudit.status === 'In Progress') {
                const { startAudit } = await import('../../../../application/capabilities/startAudit');
                await startAudit.execute({
                    actorId: userId,
                    organizationId: 'org_703',
                    timestamp: Date.now(),
                    source: 'web',
                    idempotencyKey: `req_${Date.now()}`,
                    payload: {
                        auditId: currentAudit.id,
                        actualDate: currentAudit.actual_date
                    }
                });
                setMessage('Audit started successfully via Canonical Event!');
            } else {
                // Fallback for other direct saves until Sprint 3 (Record Findings)
                const auditDocRef = doc(db, `/artifacts/${appId}/users/${userId}/internal_audits/${currentAudit.id}`);
                const { id, created_at, ...dataToSave } = currentAudit;
                await setDoc(auditDocRef, { ...dataToSave, created_at });
                setMessage('Audit report saved (legacy fallback).');
            }
            
            setTimeout(onClose, 1500); 
        } catch (error: any) {
            console.error("Error saving audit report:", error);
            setMessage('Error saving audit report. Check console.');
        } finally {
            setIsSaving(false);
        }
    };
    
    const getStatusColor = (status: AuditRecord['status']) => {
        switch (status) {
            case 'Scheduled': return 'bg-amber-100 text-amber-800';
            case 'In Progress': return 'bg-blue-100 text-blue-800';
            case 'Complete': return 'bg-green-100 text-green-800';
        }
    };

    return (
        <motion.div 
            className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            <motion.div 
                className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative"
                initial={{ y: 50, scale: 0.9 }}
                animate={{ y: 0, scale: 1 }}
                exit={{ y: 50, scale: 0.9 }}
            >
                <div className="sticky top-0 p-6 border-b bg-amber-50 flex justify-between items-center z-10">
                    <h2 className="text-3xl font-bold text-amber-800">{currentAudit.audit_id} - Audit Report</h2>
                    <motion.button 
                        onClick={onClose}
                        className="p-2 rounded-full bg-red-500 text-white hover:bg-red-600 transition"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <Trash2 size={20} />
                    </motion.button>
                </div>
                
                <CardContent className="space-y-6">
                    {/* Header Details */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b">
                        <div className="font-semibold text-gray-700">Scope: <span className="font-normal text-gray-900 block mt-1">{currentAudit.scope}</span></div>
                        <div className="font-semibold text-gray-700">Auditor: <span className="font-normal text-gray-900 block mt-1">{currentAudit.auditor}</span></div>
                        <div className="font-semibold text-gray-700">Auditee: <span className="font-normal text-gray-900 block mt-1">{currentAudit.auditee}</span></div>
                        <div className="font-semibold text-gray-700">Status: <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(currentAudit.status)}`}>{currentAudit.status}</span></div>
                    </div>
                    
                    {/* Audit Execution Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <div className="flex flex-col space-y-1">
                            <label className="text-xs font-medium text-gray-600">Actual Audit Date</label>
                            <input 
                                type="date" 
                                value={currentAudit.actual_date} 
                                onChange={(e) => handleUpdate('actual_date', e.target.value)} 
                                className="p-3 border rounded-lg focus:ring-amber-500 focus:border-amber-500 transition" 
                            />
                        </div>
                        <div className="flex flex-col space-y-1">
                            <label className="text-xs font-medium text-gray-600">Audit Status</label>
                            <select 
                                value={currentAudit.status} 
                                onChange={(e) => handleUpdate('status', e.target.value as AuditRecord['status'])}
                                className="p-3 border rounded-lg focus:ring-amber-500 focus:border-amber-500 transition appearance-none bg-white"
                            >
                                <option value="Scheduled">Scheduled</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Complete">Complete</option>
                            </select>
                        </div>
                        <div className="md:col-span-1 flex items-end">
                             <motion.button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="w-full bg-amber-600 text-white font-bold p-3 rounded-lg hover:bg-amber-700 transition disabled:bg-amber-400 shadow-md"
                                whileHover={{ scale: isSaving ? 1 : 1.02 }}
                                whileTap={{ scale: isSaving ? 1 : 0.98 }}
                            >
                                {isSaving ? 'Saving...' : 'Save Audit Progress'}
                            </motion.button>
                        </div>
                    </div>
                    
                    <textarea
                        placeholder="Overall Audit Summary/Conclusion (Mandatory when complete)"
                        value={currentAudit.summary}
                        onChange={(e) => handleUpdate('summary', e.target.value)}
                        rows={3}
                        className="w-full p-3 border rounded-lg focus:ring-amber-500 focus:border-amber-500 transition"
                    />

                    {/* Findings Section */}
                    <h3 className="text-xl font-bold text-amber-800 flex items-center gap-2 pt-4 border-t">
                        <AlertTriangle size={20} /> Audit Findings ({currentAudit.findings.length})
                    </h3>
                    
                    {/* Findings List */}
                    <div className="border rounded-lg max-h-60 overflow-y-auto">
                        {currentAudit.findings.length === 0 ? (
                            <p className="p-4 text-center text-gray-500 italic">No findings recorded yet.</p>
                        ) : (
                            currentAudit.findings.map((finding, index) => (
                                <div key={index} className="p-3 border-b hover:bg-gray-50 flex items-center space-x-4">
                                    <span className="font-semibold w-1/12">{finding.finding_id}</span>
                                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full w-2/12 text-center ${getTypeColor(finding.type)}`}>
                                        {finding.type}
                                    </span>
                                    <div className="w-7/12">
                                        <p className="text-sm text-gray-700">{finding.description} (Clause {finding.clause_ref})</p>
                                        <p className="text-xs text-gray-500 italic">CAR: {finding.car_ref || 'None'}</p>
                                    </div>
                                    <div className="w-2/12 flex justify-end">
                                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full mr-2 ${finding.closed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {finding.closed ? 'Closed' : 'Open'}
                                        </span>
                                        <button onClick={() => handleDeleteFinding(finding.finding_id)} className="text-red-500 hover:text-red-700 transition" title="Delete Finding">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    
                    {/* Add New Finding Form */}
                    <div className="pt-4 border-t">
                        <h4 className="font-semibold mb-3">Add New Finding ({nextFindingId})</h4>
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                            <select
                                value={newFinding.type}
                                onChange={(e) => setNewFinding(prev => ({ ...prev, type: e.target.value as AuditFinding['type'] }))}
                                className="p-3 border rounded-lg transition appearance-none bg-white col-span-1"
                            >
                                <option value="Major NC">Major NC</option>
                                <option value="Minor NC">Minor NC</option>
                                <option value="Observation">Observation</option>
                                <option value="Positive">Positive</option>
                            </select>
                            <input
                                type="text"
                                placeholder="Clause Ref (e.g., 8.5.1)"
                                value={newFinding.clause_ref}
                                onChange={(e) => setNewFinding(prev => ({ ...prev, clause_ref: e.target.value }))}
                                className="p-3 border rounded-lg transition col-span-1"
                            />
                            <textarea
                                placeholder="Description of Finding"
                                value={newFinding.description}
                                onChange={(e) => setNewFinding(prev => ({ ...prev, description: e.target.value }))}
                                rows={1}
                                className="p-3 border rounded-lg transition col-span-2"
                            />
                            <input
                                type="text"
                                placeholder="CAR Ref (Optional)"
                                value={newFinding.car_ref}
                                onChange={(e) => setNewFinding(prev => ({ ...prev, car_ref: e.target.value }))}
                                className="p-3 border rounded-lg transition col-span-1"
                            />
                        </div>
                        <motion.button
                            onClick={handleAddFinding}
                            className="mt-3 bg-blue-600 text-white font-bold p-2 rounded-lg hover:bg-blue-700 transition shadow-md w-full"
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                        >
                            <Plus size={16} className="inline mr-1" /> Add Finding {nextFindingId}
                        </motion.button>
                        {message && <p className="mt-2 text-center text-red-500 font-semibold">{message}</p>}
                    </div>
                    
                    {/* Footer Save Button */}
                    <motion.button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="w-full bg-amber-600 text-white font-bold p-3 rounded-lg hover:bg-amber-700 transition disabled:bg-amber-400 shadow-xl mt-4"
                        whileHover={{ scale: isSaving ? 1 : 1.02 }}
                        whileTap={{ scale: isSaving ? 1 : 0.98 }}
                    >
                        {isSaving ? 'Saving Report...' : 'Final Save and Close'}
                    </motion.button>
                </CardContent>
            </motion.div>
        </motion.div>
    );
};


// --- Audit Table Component ---
const AuditTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [auditList, setAuditList] = useState<AuditRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedAudit, setSelectedAudit] = useState<AuditRecord | null>(null);

    const auditCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/internal_audits`);

    useEffect(() => {
        if (!userId) return;

        const auditQuery = query(auditCollectionRef);

        console.log("Listening to Internal Audit Log...");

        const unsubscribe = onSnapshot(auditQuery, (snapshot) => {
            const list: AuditRecord[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<AuditRecord, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            // Sort by status (Scheduled first) then creation time (newest first)
            const statusOrder: Record<AuditRecord['status'], number> = { 'Scheduled': 1, 'In Progress': 2, 'Complete': 3 };
            list.sort((a, b) => {
                if (a.status !== b.status) {
                    return statusOrder[a.status] - statusOrder[b.status];
                }
                return b.created_at - a.created_at; 
            });
            
            setAuditList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to Audit Log:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    const getStatusColor = (status: AuditRecord['status']) => {
        switch (status) {
            case 'Scheduled': return 'bg-amber-100 text-amber-800';
            case 'In Progress': return 'bg-blue-100 text-blue-800';
            case 'Complete': return 'bg-green-100 text-green-800';
        }
    };


    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this internal audit record? This action cannot be undone.")) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/internal_audits/${id}`);
            await deleteDoc(docRef);
            console.log("Audit record deleted:", id);
        } catch (error) {
            console.error("Error deleting audit record:", error);
        }
    };
    

    if (isLoading) {
        return <div className="text-center p-10 text-lg text-amber-700">Loading Audit Schedule...</div>;
    }

    return (
        <Card>
            <CardContent className="p-0">
                <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                    <Search size={24} /> Audit Schedule & Reports ({auditList.length} Total)
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">Audit ID & Scope</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">Dates & Auditor</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">NCs / Observations</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {auditList.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500 italic">
                                        No internal audits have been scheduled yet.
                                    </td>
                                </tr>
                            ) : (
                                auditList.map((audit) => (
                                    <motion.tr 
                                        key={audit.id} 
                                        initial={{ opacity: 0, y: 10 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        transition={{ duration: 0.3 }}
                                        className="hover:bg-amber-50"
                                    >
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            <div className="font-bold text-gray-900">{audit.audit_id}</div>
                                            <div className="text-xs text-gray-600">{audit.scope}</div>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-600">
                                            <div className="flex items-center gap-1"><Calendar size={12} /> Sched: {audit.scheduled_date}</div>
                                            <div className="flex items-center gap-1"><Clock size={12} /> Actual: {audit.actual_date || 'N/A'}</div>
                                            <div className="flex items-center gap-1"><Users size={12} /> By: {audit.auditor}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(audit.status)}`}>
                                                {audit.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-semibold">
                                            {audit.findings.length} Findings
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button 
                                                onClick={() => setSelectedAudit(audit)}
                                                className="text-amber-600 hover:text-amber-900 p-1 rounded-full hover:bg-amber-100 transition"
                                                title="View / Edit Report"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(audit.id)}
                                                className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50 transition"
                                                title="Delete Audit"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-6 text-sm text-gray-500 border-t mt-4">
                    <FileText size={16} className="inline mr-2 text-amber-600"/> 
                    Internal audits are mandatory to ensure the QMS conforms to planned arrangements and is effectively implemented and maintained.
                </div>
            </CardContent>
            
            <AnimatePresence>
                {selectedAudit && (
                    <AuditDetailModal 
                        audit={selectedAudit} 
                        onClose={() => setSelectedAudit(null)}
                        userId={userId}
                    />
                )}
            </AnimatePresence>
        </Card>
    );
};


// --- Main Page Component ---
const InternalAuditPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Internal Audit Planner (HLS 9.2)">
             <div className="text-center p-20 text-lg text-purple-700 font-semibold">
                🔍 Verifying Authority to Access Audit Records...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Internal Audit Planner (HLS 9.2)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Internal Audit Planner is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Internal Audit Planner & Report (HLS 9.2)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-amber-900 flex items-center justify-center gap-3">
                        <Search size={32} /> Internal Audit Management
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        Systematic and independent examination of the QMS (HLS 9.2).
                    </p>
                </header>

                <AuditForm userId={userId} />
                <AuditTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default InternalAuditPage;