'use client';

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    AlertTriangle, Search, Plus, Trash2, Edit, Save, Clock, CheckCircle, X, FileText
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
 * 🚨 Corrective Action Request (CAR) Model (HLS 10.2)
 */
interface CARRecord {
    id: string; // Firestore document ID
    car_id: string; // Unique CAR ID (e.g., CAR-2025-001)
    date_raised: string; // Date the nonconformity was identified
    raised_by: string; // Person who raised the CAR
    source: 'Customer Complaint' | 'Internal Audit' | 'Process Monitoring' | 'Supplier Issue' | 'Management Review' | 'Other'; // Source of nonconformity
    clause_ref: string; // QMS Clause reference (e.g., 8.5.1)
    
    // Nonconformity Details
    nonconformity_description: string; // What happened
    immediate_action: string; // Action to control or correct the NC
    
    // Investigation & Correction
    root_cause_analysis: string; // The systematic analysis (e.g., 5 Whys, Fishbone)
    corrective_action: string; // Action taken to eliminate the cause and prevent recurrence
    responsible_person: string; // Who is responsible for implementing the CA
    target_date: string; // Target date for completion
    
    // Verification & Closure
    verification_of_effectiveness: string; // Details on checking if CA worked (HLS 10.2.2)
    closure_date: string; // Date the CAR was formally closed
    status: 'Open' | 'In Progress' | 'Verified' | 'Closed';
    
    created_at: number; // Timestamp for sorting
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


// --- CAR Initiation Form Component ---
const CARForm: React.FC<{ userId: string }> = ({ userId }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [carId, setCarId] = useState('');
    const [dateRaised, setDateRaised] = useState(new Date().toISOString().substring(0, 10));
    const [raisedBy, setRaisedBy] = useState('');
    const [source, setSource] = useState<CARRecord['source']>('Internal Audit');
    const [clauseRef, setClauseRef] = useState('');
    const [nonconformityDescription, setNonconformityDescription] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const carCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/corrective_actions`);

    const resetForm = useCallback(() => {
        setCarId('');
        setDateRaised(new Date().toISOString().substring(0, 10)); 
        setRaisedBy('');
        setSource('Internal Audit');
        setClauseRef('');
        setNonconformityDescription('');
        setMessage('');
    }, []);

    useEffect(() => {
        if (isAdding) {
            resetForm();
        }
    }, [isAdding, resetForm]);
    
    // Auto-generate CAR ID (Simple placeholder)
    useEffect(() => {
        const year = new Date().getFullYear();
        setCarId(`CAR-${year}-XX`); 
    }, []);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!carId || !raisedBy || !nonconformityDescription || !clauseRef) {
            setMessage('CAR ID, Raised By, Nonconformity Description, and Clause Ref are required.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(carCollectionRef, {
                car_id: carId.toUpperCase(),
                date_raised: dateRaised,
                raised_by: raisedBy,
                source: source,
                clause_ref: clauseRef,
                nonconformity_description: nonconformityDescription,
                immediate_action: 'None recorded yet.',
                root_cause_analysis: 'Investigation pending.',
                corrective_action: 'Action pending investigation.',
                responsible_person: 'TBD',
                target_date: '',
                verification_of_effectiveness: 'Verification pending closure.',
                closure_date: '',
                status: 'Open',
                created_at: Date.now(),
            } as Omit<CARRecord, 'id'>);
            
            setMessage(`🚨 Nonconformity "${carId.toUpperCase()}" logged and CAR initiated!`);
            setIsAdding(false); // Close form on success
            resetForm();
        } catch (error) {
            console.error("Error initiating CAR:", error);
            setMessage('Error initiating CAR. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-red-600">
            <CardContent>
                <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-bold text-red-800 flex items-center gap-2">
                        <AlertTriangle size={24} /> Initiate Corrective Action Request (CAR)
                    </h3>
                    <motion.button
                        onClick={() => setIsAdding(!isAdding)}
                        className="bg-red-500 text-white font-bold p-2 rounded-full hover:bg-red-600 transition shadow-md"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        {isAdding ? <X size={20} /> : <Plus size={20} />}
                    </motion.button>
                </div>
                
                <AnimatePresence>
                {isAdding && (
                    <motion.form 
                        onSubmit={handleSubmit} 
                        className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 p-4 border rounded-lg bg-red-50"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {/* Initiation Fields */}
                        <input
                            type="text"
                            placeholder="CAR ID (e.g., CAR-2025-001)"
                            value={carId}
                            onChange={(e) => setCarId(e.target.value)}
                            required
                            className="p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition"
                        />
                        <input
                            type="text"
                            placeholder="Raised By (Your Name)"
                            value={raisedBy}
                            onChange={(e) => setRaisedBy(e.target.value)}
                            required
                            className="p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition"
                        />
                        <select
                            value={source}
                            onChange={(e) => setSource(e.target.value as CARRecord['source'])}
                            className="p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition appearance-none bg-white"
                        >
                            <option value="Customer Complaint">Customer Complaint</option>
                            <option value="Internal Audit">Internal Audit</option>
                            <option value="Process Monitoring">Process Monitoring</option>
                            <option value="Supplier Issue">Supplier Issue</option>
                            <option value="Management Review">Management Review</option>
                            <option value="Other">Other</option>
                        </select>
                         <input
                            type="text"
                            placeholder="QMS Clause Ref (e.g., 8.5.1)"
                            value={clauseRef}
                            onChange={(e) => setClauseRef(e.target.value)}
                            required
                            className="p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition"
                        />
                        
                        <textarea
                            placeholder="Description of the Nonconformity (What went wrong?)"
                            value={nonconformityDescription}
                            onChange={(e) => setNonconformityDescription(e.target.value)}
                            rows={3}
                            required
                            className="md:col-span-4 p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition"
                        />


                        <motion.button
                            type="submit"
                            disabled={isSubmitting}
                            className="md:col-span-4 bg-red-600 text-white font-bold p-3 rounded-lg hover:bg-red-700 transition disabled:bg-red-400 shadow-md mt-2"
                            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                        >
                            {isSubmitting ? 'Submitting...' : 'Log Nonconformity and Initiate CAR'}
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


// --- CAR Detail Modal (Investigation & Closure) Component ---
const CARDetailModal: React.FC<{ car: CARRecord, onClose: () => void, userId: string }> = ({ car, onClose, userId }) => {
    const [currentCAR, setCurrentCAR] = useState<CARRecord>(car);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [activeTab, setActiveTab] = useState<'correction' | 'investigation' | 'verification'>('correction');
    
    // Determine if the CAR is closed
    const isClosed = currentCAR.status === 'Closed';

    const handleUpdate = (field: keyof CARRecord, value: any) => {
        setCurrentCAR(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        setMessage('');

        try {
            const carDocRef = doc(db, `/artifacts/${appId}/users/${userId}/corrective_actions/${currentCAR.id}`);
            
            // Auto-update status based on content completeness
            let newStatus = currentCAR.status;
            if (newStatus !== 'Closed') {
                 if (currentCAR.corrective_action && currentCAR.root_cause_analysis) {
                    newStatus = 'In Progress';
                }
                if (currentCAR.verification_of_effectiveness && newStatus !== 'Open') {
                    newStatus = 'Verified';
                }
            }
            
            const finalCAR = { 
                ...currentCAR, 
                status: newStatus 
            };
            
            // Prepare data for Firestore: exclude the 'id' field
            const { id, created_at, ...dataToSave } = finalCAR;

            await setDoc(carDocRef, { ...dataToSave, created_at });
            setMessage('CAR updated successfully! Status: ' + newStatus);
            // Update state to reflect status change immediately
            setCurrentCAR(finalCAR);
            // Close after a delay if closed
            if (finalCAR.status === 'Closed') {
                setTimeout(onClose, 1500); 
            }
        } catch (error) {
            console.error("Error saving CAR:", error);
            setMessage('Error saving CAR. Check console.');
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleCloseCAR = () => {
        if (!currentCAR.corrective_action || !currentCAR.root_cause_analysis || !currentCAR.verification_of_effectiveness) {
            setMessage("Cannot close CAR: Root Cause, Corrective Action, and Verification of Effectiveness must all be completed.");
            return;
        }
        if (!window.confirm("Are you sure you want to CLOSE this Corrective Action Request? This signifies completion.")) {
            return;
        }
        
        setCurrentCAR(prev => ({ 
            ...prev, 
            status: 'Closed', 
            closure_date: new Date().toISOString().substring(0, 10) 
        }));
        // Trigger save immediately after setting state
        handleSave();
    };


    const getStatusColor = (status: CARRecord['status']) => {
        switch (status) {
            case 'Open': return 'bg-red-100 text-red-800 border-red-300';
            case 'In Progress': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            case 'Verified': return 'bg-blue-100 text-blue-800 border-blue-300';
            case 'Closed': return 'bg-green-100 text-green-800 border-green-300';
        }
    };
    
    // --- Tab Content Renderers ---

    const renderCorrectionTab = () => (
        <motion.div 
            key="correction-content"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
        >
            <h4 className="text-xl font-bold text-gray-800 border-b pb-2">Initial Action (Correction)</h4>
            <p className="text-sm text-gray-600">The immediate action taken to contain the nonconformity and deal with the consequences.</p>
            <textarea
                placeholder="Immediate Action/Correction Taken"
                value={currentCAR.immediate_action}
                onChange={(e) => handleUpdate('immediate_action', e.target.value)}
                rows={3}
                disabled={isClosed}
                className="w-full p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition"
            />
        </motion.div>
    );
    
    const renderInvestigationTab = () => (
        <motion.div 
            key="investigation-content"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
        >
            <h4 className="text-xl font-bold text-gray-800 border-b pb-2">Investigation & Corrective Action (HLS 10.2)</h4>
            <p className="text-sm text-gray-600">Action taken to **eliminate the cause** of the nonconformity and **prevent recurrence**.</p>
            
            <textarea
                placeholder="Root Cause Analysis (e.g., 5 Whys, Fishbone Diagram findings)"
                value={currentCAR.root_cause_analysis}
                onChange={(e) => handleUpdate('root_cause_analysis', e.target.value)}
                rows={4}
                disabled={isClosed}
                className="w-full p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition bg-yellow-50"
            />
            <textarea
                placeholder="Corrective Action Plan (What permanent change will be made?)"
                value={currentCAR.corrective_action}
                onChange={(e) => handleUpdate('corrective_action', e.target.value)}
                rows={4}
                disabled={isClosed}
                className="w-full p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition bg-yellow-50"
            />
            
            <div className="grid grid-cols-2 gap-4">
                <input
                    type="text"
                    placeholder="Responsible Person"
                    value={currentCAR.responsible_person}
                    onChange={(e) => handleUpdate('responsible_person', e.target.value)}
                    disabled={isClosed}
                    className="p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition"
                />
                 <input
                    type="date"
                    placeholder="Target Date"
                    value={currentCAR.target_date}
                    onChange={(e) => handleUpdate('target_date', e.target.value)}
                    disabled={isClosed}
                    className="p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition"
                />
            </div>
        </motion.div>
    );

    const renderVerificationTab = () => (
        <motion.div 
            key="verification-content"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
        >
            <h4 className="text-xl font-bold text-gray-800 border-b pb-2">Verification & Closure (HLS 10.2.2)</h4>
            <p className="text-sm text-gray-600">Verification is required to ensure the implemented corrective action **prevented recurrence**.</p>
            
            <textarea
                placeholder="Verification of Effectiveness (How was it checked? Was the root cause successfully eliminated?)"
                value={currentCAR.verification_of_effectiveness}
                onChange={(e) => handleUpdate('verification_of_effectiveness', e.target.value)}
                rows={4}
                disabled={isClosed}
                className="w-full p-3 border rounded-lg focus:ring-green-500 focus:border-green-500 transition bg-green-50"
            />
            
            {!isClosed && (
                <motion.button
                    onClick={handleCloseCAR}
                    className="w-full bg-green-600 text-white font-bold p-3 rounded-lg hover:bg-green-700 transition shadow-md disabled:bg-green-400 mt-4"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <CheckCircle size={20} className="inline mr-2" /> Close CAR
                </motion.button>
            )}
            {isClosed && (
                <p className="p-3 text-center text-lg font-bold text-green-700 border border-green-700 rounded-lg bg-green-50 mt-4">
                    CAR Closed on {currentCAR.closure_date}
                </p>
            )}
        </motion.div>
    );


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
                <div className="sticky top-0 p-6 border-b bg-red-50 flex justify-between items-center z-10">
                    <h2 className="text-3xl font-bold text-red-800">{currentCAR.car_id} - Corrective Action Request</h2>
                    <motion.button 
                        onClick={onClose}
                        className="p-2 rounded-full bg-red-500 text-white hover:bg-red-600 transition"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <X size={20} />
                    </motion.button>
                </div>
                
                <CardContent className="space-y-6">
                    {/* Header Details */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pb-4 border-b">
                        <div className="font-semibold text-gray-700">Raised By: <span className="font-normal text-gray-900 block mt-1">{currentCAR.raised_by}</span></div>
                        <div className="font-semibold text-gray-700">Source: <span className="font-normal text-gray-900 block mt-1">{currentCAR.source}</span></div>
                        <div className="font-semibold text-gray-700">Clause: <span className="font-normal text-gray-900 block mt-1">{currentCAR.clause_ref}</span></div>
                        <div className="font-semibold text-gray-700">Target Date: <span className="font-normal text-gray-900 block mt-1">{currentCAR.target_date || 'TBD'}</span></div>
                        <div className="font-semibold text-gray-700">Status: <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(currentCAR.status)} block mt-1`}>{currentCAR.status}</span></div>
                    </div>
                    
                    {/* Nonconformity Description */}
                    <div className="p-4 border rounded-lg bg-red-50">
                        <h4 className="font-bold text-red-800 mb-2">Nonconformity:</h4>
                        <p className="text-gray-700 italic">{currentCAR.nonconformity_description}</p>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex border-b border-gray-200">
                        <button
                            className={`py-2 px-4 font-semibold text-md transition-colors ${
                                activeTab === 'correction' 
                                    ? 'border-b-4 border-gray-600 text-gray-800' 
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                            onClick={() => setActiveTab('correction')}
                        >
                            Correction (Immediate Action)
                        </button>
                        <button
                            className={`py-2 px-4 font-semibold text-md transition-colors ${
                                activeTab === 'investigation' 
                                    ? 'border-b-4 border-yellow-600 text-yellow-800' 
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                            onClick={() => setActiveTab('investigation')}
                        >
                            Investigation & Action
                        </button>
                        <button
                            className={`py-2 px-4 font-semibold text-md transition-colors ${
                                activeTab === 'verification' 
                                    ? 'border-b-4 border-green-600 text-green-800' 
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                            onClick={() => setActiveTab('verification')}
                        >
                            Verification & Closure
                        </button>
                    </div>

                    {/* Content Area */}
                    <AnimatePresence mode="wait">
                        {activeTab === 'correction' && renderCorrectionTab()}
                        {activeTab === 'investigation' && renderInvestigationTab()}
                        {activeTab === 'verification' && renderVerificationTab()}
                    </AnimatePresence>
                    
                    {message && <p className={`mt-4 text-center font-semibold ${isClosed ? 'text-green-600' : 'text-red-500'}`}>{message}</p>}
                    
                    {/* Footer Save Button */}
                    {!isClosed && (
                        <motion.button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="w-full bg-red-600 text-white font-bold p-3 rounded-lg hover:bg-red-700 transition disabled:bg-red-400 shadow-xl mt-4"
                            whileHover={{ scale: isSaving ? 1 : 1.02 }}
                            whileTap={{ scale: isSaving ? 1 : 0.98 }}
                        >
                            <Save size={20} className="inline mr-2" /> {isSaving ? 'Saving Progress...' : 'Save Progress'}
                        </motion.button>
                    )}
                </CardContent>
            </motion.div>
        </motion.div>
    );
};


// --- CAR Log Table Component ---
const CARTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [carList, setCARList] = useState<CARRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedCAR, setSelectedCAR] = useState<CARRecord | null>(null);

    const carCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/corrective_actions`);

    useEffect(() => {
        if (!userId) return;

        const carQuery = query(carCollectionRef);

        console.log("Listening to CAR Log...");

        const unsubscribe = onSnapshot(carQuery, (snapshot) => {
            const list: CARRecord[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<CARRecord, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            // Sort by status (Open first) then creation time (newest first)
            const statusOrder: Record<CARRecord['status'], number> = { 'Open': 1, 'In Progress': 2, 'Verified': 3, 'Closed': 4 };
            list.sort((a, b) => {
                if (a.status !== b.status) {
                    return statusOrder[a.status] - statusOrder[b.status];
                }
                return b.created_at - a.created_at; 
            });
            
            setCARList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to CAR Log:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    const getStatusColor = (status: CARRecord['status']) => {
        switch (status) {
            case 'Open': return 'bg-red-100 text-red-800';
            case 'In Progress': return 'bg-yellow-100 text-yellow-800';
            case 'Verified': return 'bg-blue-100 text-blue-800';
            case 'Closed': return 'bg-green-100 text-green-800';
        }
    };


    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this Corrective Action Request? This action should only be taken if the CAR was raised in error.")) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/corrective_actions/${id}`);
            await deleteDoc(docRef);
            console.log("CAR record deleted:", id);
        } catch (error) {
            console.error("Error deleting CAR record:", error);
        }
    };
    

    if (isLoading) {
        return <div className="text-center p-10 text-lg text-red-700">Loading Corrective Action Log...</div>;
    }

    return (
        <Card>
            <CardContent className="p-0">
                <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                    <Search size={24} /> CAR Log & Status Tracker ({carList.length} Total)
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">CAR ID & Source</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-2/5">Nonconformity & Action</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Target Date</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {carList.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500 italic">
                                        No Corrective Action Requests have been logged yet.
                                    </td>
                                </tr>
                            ) : (
                                carList.map((car) => (
                                    <motion.tr 
                                        key={car.id} 
                                        initial={{ opacity: 0, y: 10 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        transition={{ duration: 0.3 }}
                                        className="hover:bg-red-50"
                                    >
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            <div className="font-bold text-gray-900">{car.car_id} (Clause {car.clause_ref})</div>
                                            <div className="text-xs text-gray-600">Source: {car.source}</div>
                                            <div className="text-xs text-gray-600">Raised: {car.date_raised}</div>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-600 max-w-sm overflow-hidden whitespace-nowrap" title={car.nonconformity_description}>
                                            <div className="font-semibold text-gray-800 truncate">NC: {car.nonconformity_description}</div>
                                            <div className="italic truncate pt-1">Action: {car.corrective_action || 'Pending Investigation...'}</div>
                                        </td>
                                        <td className="px-6 py-4 text-center text-xs font-semibold text-gray-700">
                                            {car.target_date || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(car.status)}`}>
                                                {car.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button 
                                                onClick={() => setSelectedCAR(car)}
                                                className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-100 transition"
                                                title="Complete Investigation & Close"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(car.id)}
                                                className="text-gray-400 hover:text-red-600 p-1 rounded-full hover:bg-gray-50 transition"
                                                title="Delete CAR"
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
                    <FileText size={16} className="inline mr-2 text-red-600"/> 
                    HLS 10.2 requires your organization to react to nonconformities and take action to control, correct, and prevent their recurrence (Corrective Action).
                </div>
            </CardContent>
            
            <AnimatePresence>
                {selectedCAR && (
                    <CARDetailModal 
                        car={selectedCAR} 
                        onClose={() => setSelectedCAR(null)}
                        userId={userId}
                    />
                )}
            </AnimatePresence>
        </Card>
    );
};


// --- Main Page Component ---
const CARLogPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Corrective Action Request Log (HLS 10.2)">
             <div className="text-center p-20 text-lg text-red-700 font-semibold">
                🚨 Accessing Nonconformity Log...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Corrective Action Request Log (HLS 10.2)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Corrective Action Log is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Corrective Action Request Log (HLS 10.2)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-red-900 flex items-center justify-center gap-3">
                        <AlertTriangle size={32} /> Nonconformity & Corrective Action Log
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        The structured approach to managing problems and preventing recurrence (HLS 10.2).
                    </p>
                </header>

                <CARForm userId={userId} />
                <CARTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default CARLogPage;