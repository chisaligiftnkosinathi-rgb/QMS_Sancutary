'use client';

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { 
    AlertTriangle, Plus, Trash2, Calendar, Frown, CheckSquare, Settings, XOctagon
} from 'lucide-react';

// --- FIREBASE IMPORTS AND GLOBAL CONFIG SETUP ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, User } from 'firebase/auth';
import { 
    getFirestore, onSnapshot, setLogLevel, collection, addDoc, query, deleteDoc, doc 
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
 * 🚨 Nonconformity Record Model (HLS 8.7)
 */
interface NonconformityRecord {
    id: string; // Firestore document ID
    nc_id: string; // Internal unique ID (e.g., NC-2025-001)
    date_found: string; // Date NC was identified
    description: string; // Detailed description of the nonconformity
    source: 'Internal' | 'Customer' | 'Supplier' | 'Audit';
    immediate_action: string; // Containment or correction taken immediately
    disposition: 'Scrap' | 'Rework' | 'Accept-As-Is' | 'Return-To-Supplier';
    car_ref: string; // Reference to a Corrective Action Request (CAR) if initiated
    closed: boolean; // Flag if the NC record is resolved/closed
    created_at: number; // Timestamp for sorting
}

// --- Utility Components (Reusing patterns) ---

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


// --- Nonconformity Form Component ---
const NonconformityForm: React.FC<{ userId: string }> = ({ userId }) => {
    const [ncId, setNcId] = useState('');
    const [dateFound, setDateFound] = useState('');
    const [description, setDescription] = useState('');
    const [source, setSource] = useState<NonconformityRecord['source']>('Internal');
    const [immediateAction, setImmediateAction] = useState('');
    const [disposition, setDisposition] = useState<NonconformityRecord['disposition']>('Scrap');
    const [carRef, setCarRef] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const ncCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/nonconformities`);

    const resetForm = () => {
        setNcId('');
        setDateFound(new Date().toISOString().substring(0, 10)); // Set to today's date
        setDescription('');
        setSource('Internal');
        setImmediateAction('');
        setDisposition('Scrap');
        setCarRef('');
    };
    
    // Initialize dateFound to today's date on component load
    useEffect(() => {
        resetForm();
    }, []);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!ncId || !dateFound || !description || !userId) {
            setMessage('NC ID, Date Found, and Description are required.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(ncCollectionRef, {
                nc_id: ncId.toUpperCase(),
                date_found: dateFound,
                description,
                source,
                immediate_action: immediateAction,
                disposition,
                car_ref: carRef,
                closed: false, // Always starts as open
                created_at: Date.now(),
            } as Omit<NonconformityRecord, 'id'>);
            setMessage(`🚨 Nonconformity Record "${ncId.toUpperCase()}" logged successfully!`);
            resetForm();
        } catch (error) {
            console.error("Error adding NC record:", error);
            setMessage('Error logging nonconformity. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-red-600">
            <CardContent>
                <h3 className="text-2xl font-bold text-red-800 mb-4 flex items-center gap-2">
                    <Plus size={24} /> Log New Nonconforming Output (HLS 8.7)
                </h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Identification */}
                    <input
                        type="text"
                        placeholder="NC ID (e.g., NC-001)"
                        value={ncId}
                        onChange={(e) => setNcId(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition"
                    />
                    <div className="flex flex-col space-y-1">
                        <label className="text-xs font-medium text-gray-600">Date Found</label>
                        <input type="date" value={dateFound} onChange={(e) => setDateFound(e.target.value)} required className="p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition" />
                    </div>
                     <select
                        value={source}
                        onChange={(e) => setSource(e.target.value as NonconformityRecord['source'])}
                        className="p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition appearance-none bg-white"
                    >
                        <option value="Internal">Internal</option>
                        <option value="Customer">Customer</option>
                        <option value="Supplier">Supplier</option>
                        <option value="Audit">Audit</option>
                    </select>
                    <select
                        value={disposition}
                        onChange={(e) => setDisposition(e.target.value as NonconformityRecord['disposition'])}
                        className="p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition appearance-none bg-white"
                    >
                        <option value="Scrap">Scrap (Discard)</option>
                        <option value="Rework">Rework (Corrective Repair)</option>
                        <option value="Accept-As-Is">Accept-As-Is (Waiver)</option>
                        <option value="Return-To-Supplier">Return-To-Supplier</option>
                    </select>

                    <textarea
                        placeholder="Description of Nonconformity (What is wrong?)"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={2}
                        required
                        className="md:col-span-4 p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition"
                    />

                    <textarea
                        placeholder="Immediate Action/Containment (What did you do right now to stop it?)"
                        value={immediateAction}
                        onChange={(e) => setImmediateAction(e.target.value)}
                        rows={2}
                        className="md:col-span-3 p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition"
                    />

                    <input
                        type="text"
                        placeholder="CAR Reference (e.g., CAR-001) - Optional"
                        value={carRef}
                        onChange={(e) => setCarRef(e.target.value)}
                        className="p-3 border rounded-lg focus:ring-red-500 focus:border-red-500 transition"
                    />


                    <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        className="md:col-span-4 bg-red-600 text-white font-bold p-3 rounded-lg hover:bg-red-700 transition disabled:bg-red-400 shadow-md mt-4"
                        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    >
                        {isSubmitting ? 'Logging Nonconformity...' : 'Record Nonconforming Output'}
                    </motion.button>
                </form>
                {message && (
                    <p className={`mt-4 text-center font-semibold ${message.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
                        {message}
                    </p>
                )}
            </CardContent>
        </Card>
    );
};

// --- Nonconformity List/Table Component ---
const NonconformityTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [ncList, setNcList] = useState<NonconformityRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const ncCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/nonconformities`);

    useEffect(() => {
        if (!userId) return;

        const ncQuery = query(ncCollectionRef);

        console.log("Listening to Nonconformity Log...");

        const unsubscribe = onSnapshot(ncQuery, (snapshot) => {
            const list: NonconformityRecord[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<NonconformityRecord, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            // Sort by closed status (open first), then creation time (newest first)
            list.sort((a, b) => {
                if (a.closed !== b.closed) {
                    return a.closed ? 1 : -1; // Open (false) comes first
                }
                return b.created_at - a.created_at; 
            });
            
            setNcList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to NC Log:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    const getStatusColor = (closed: boolean) => {
        return closed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800 font-bold animate-pulse';
    };
    
    const getDispositionColor = (disposition: NonconformityRecord['disposition']) => {
        switch (disposition) {
            case 'Scrap': return 'text-red-600';
            case 'Rework': return 'text-yellow-600';
            case 'Accept-As-Is': return 'text-purple-600';
            case 'Return-To-Supplier': return 'text-blue-600';
        }
    }


    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this nonconformity record? This action cannot be undone.")) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/nonconformities/${id}`);
            await deleteDoc(docRef);
            console.log("NC record deleted:", id);
        } catch (error) {
            console.error("Error deleting NC record:", error);
        }
    };
    
    const handleToggleClosed = async (nc: NonconformityRecord) => {
        if (!window.confirm(`Are you sure you want to mark NC ${nc.nc_id} as ${nc.closed ? 'OPEN' : 'CLOSED'}?`)) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/nonconformities/${nc.id}`);
            // Simple update is fine for a single field
            await setDoc(docRef, { closed: !nc.closed }, { merge: true }); 
            console.log(`NC ${nc.nc_id} status toggled.`);
        } catch (error) {
            console.error("Error toggling NC status:", error);
        }
    };


    if (isLoading) {
        return <div className="text-center p-10 text-lg text-red-700">Accessing Nonconformity Archive...</div>;
    }

    return (
        <Card>
            <CardContent className="p-0">
                <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                    <XOctagon size={24} /> Nonconformity Records ({ncList.length} Total)
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4">NC ID & Description</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Immediate Action</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Disposition / CAR</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {ncList.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 italic">
                                        The quality system is perfectly flawless! (Or no nonconformities logged yet.)
                                    </td>
                                </tr>
                            ) : (
                                ncList.map((nc) => (
                                    <motion.tr 
                                        key={nc.id} 
                                        initial={{ opacity: 0, y: 10 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        transition={{ duration: 0.3 }}
                                        className={`${nc.closed ? 'opacity-70 bg-green-50' : 'bg-red-50 hover:bg-red-100'}`}
                                    >
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            <div className="font-bold text-gray-900 flex items-center gap-2">
                                                {nc.nc_id} <span className="text-xs font-normal text-gray-500">({nc.date_found})</span>
                                            </div>
                                            <div className="text-xs">{nc.description}</div>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-600 max-w-xs">
                                            {nc.immediate_action || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                                            {nc.source}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-center">
                                            <div className={`font-semibold ${getDispositionColor(nc.disposition)}`}>
                                                {nc.disposition}
                                            </div>
                                            <div className="text-gray-500 text-xs italic">
                                                CAR Ref: {nc.car_ref || 'None'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(nc.closed)}`}>
                                                {nc.closed ? 'CLOSED' : 'OPEN'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button 
                                                onClick={() => handleToggleClosed(nc)}
                                                className={`p-1 rounded-full transition ${nc.closed ? 'text-green-600 hover:bg-green-200' : 'text-red-600 hover:bg-red-200'}`}
                                                title={nc.closed ? "Mark as Open" : "Mark as Closed"}
                                            >
                                                {nc.closed ? <Frown size={16} /> : <CheckSquare size={16} />}
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(nc.id)}
                                                className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50 transition"
                                                title="Delete Record"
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
                    <Settings size={16} className="inline mr-2 text-red-600"/> 
                    Nonconforming outputs require immediate containment and are the primary input for future corrective action.
                </div>
            </CardContent>
        </Card>
    );
};


// --- Main Page Component ---
const NonconformityLogPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Nonconformity Log (HLS 8.7)">
             <div className="text-center p-20 text-lg text-purple-700 font-semibold">
                🚨 Verifying Authority to Access Deviation Records...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Nonconformity Log (HLS 8.7)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Nonconformity Log is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Nonconformity Log (HLS 8.7)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-red-900 flex items-center justify-center gap-3">
                        <AlertTriangle size={32} /> Nonconforming Outputs Log
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        Managing failures, defects, and deviations—the core of improvement (HLS 8.7).
                    </p>
                </header>

                <NonconformityForm userId={userId} />
                <NonconformityTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default NonconformityLogPage;