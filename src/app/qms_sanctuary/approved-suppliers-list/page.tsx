'use client';

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { 
    Truck, Plus, Trash2, Calendar, CheckCircle, List, BarChart4, XCircle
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
 * 🚚 Supplier Record Model (HLS 8.4)
 */
interface SupplierRecord {
    id: string; // Firestore document ID
    name: string;
    supplier_id: string; // Internal unique ID (e.g., SUP-001)
    status: 'Approved' | 'Conditional' | 'Rejected' | 'Pending Review';
    scope: string; // Product/Service provided
    evaluation_date: string; // ISO Date string of initial/last evaluation
    re_evaluation_due: string; // ISO Date string for next mandatory review
    performance_notes: string; // Summary of performance
    created_at: number; // Timestamp for sorting
}

// Helper to determine the status based on the re-evaluation due date
const getEvaluationStatus = (reEvalDue: string): 'Valid' | 'Review Soon' | 'Overdue' => {
    const today = new Date();
    const review = new Date(reEvalDue);
    const differenceInDays = (review.getTime() - today.getTime()) / (1000 * 3600 * 24);

    if (!reEvalDue) return 'Valid'; // No date set, assume perpetual for now
    if (differenceInDays < 0) return 'Overdue';
    if (differenceInDays <= 60) return 'Review Soon'; // Within 60 days
    return 'Valid';
};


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


// --- Supplier Form Component ---
const SupplierForm: React.FC<{ userId: string }> = ({ userId }) => {
    const [name, setName] = useState('');
    const [supplierId, setSupplierId] = useState('');
    const [status, setStatus] = useState<SupplierRecord['status']>('Pending Review');
    const [scope, setScope] = useState('');
    const [evaluationDate, setEvaluationDate] = useState('');
    const [reEvaluationDue, setReEvaluationDue] = useState('');
    const [performanceNotes, setPerformanceNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const supplierCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/suppliers`);

    const resetForm = () => {
        setName('');
        setSupplierId('');
        setStatus('Pending Review');
        setScope('');
        setEvaluationDate('');
        setReEvaluationDue('');
        setPerformanceNotes('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !supplierId || !scope || !userId) {
            setMessage('Name, ID, and Scope are required.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(supplierCollectionRef, {
                name,
                supplier_id: supplierId.toUpperCase(),
                status,
                scope,
                evaluation_date: evaluationDate,
                re_evaluation_due: reEvaluationDue,
                performance_notes: performanceNotes,
                created_at: Date.now(),
            } as Omit<SupplierRecord, 'id'>);
            setMessage(`🚚 Supplier "${name}" registered and assigned status: ${status}.`);
            resetForm();
        } catch (error) {
            console.error("Error adding supplier record:", error);
            setMessage('Error registering supplier. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-violet-500">
            <CardContent>
                <h3 className="text-2xl font-bold text-violet-800 mb-4 flex items-center gap-2">
                    <Plus size={24} /> Register New External Provider (HLS 8.4)
                </h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Primary Details */}
                    <input
                        type="text"
                        placeholder="Supplier Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition md:col-span-2"
                    />
                    <input
                        type="text"
                        placeholder="Supplier ID (e.g., SUP-001)"
                        value={supplierId}
                        onChange={(e) => setSupplierId(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition"
                    />
                     <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as SupplierRecord['status'])}
                        className="p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition appearance-none bg-white"
                    >
                        <option value="Approved">Approved</option>
                        <option value="Conditional">Conditional (Monitor Closely)</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Pending Review">Pending Review</option>
                    </select>

                    <input
                        type="text"
                        placeholder="Scope of Provision (What do they supply? e.g., Raw Materials, Calibration Services)"
                        value={scope}
                        onChange={(e) => setScope(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition md:col-span-4"
                    />

                    {/* Date Controls */}
                    <div className="flex flex-col space-y-1">
                        <label className="text-xs font-medium text-gray-600">Initial/Last Evaluation Date</label>
                        <input type="date" value={evaluationDate} onChange={(e) => setEvaluationDate(e.target.value)} className="p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition" />
                    </div>
                    <div className="flex flex-col space-y-1">
                        <label className="text-xs font-medium text-gray-600">Next Re-evaluation Due</label>
                        <input type="date" value={reEvaluationDue} onChange={(e) => setReEvaluationDue(e.target.value)} className="p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition" />
                    </div>
                    
                    <textarea
                        placeholder="Performance Notes (Summary of initial assessment or ongoing performance monitoring)"
                        value={performanceNotes}
                        onChange={(e) => setPerformanceNotes(e.target.value)}
                        rows={2}
                        className="md:col-span-2 p-3 border rounded-lg focus:ring-violet-500 focus:border-violet-500 transition"
                    />

                    <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        className="md:col-span-4 bg-violet-600 text-white font-bold p-3 rounded-lg hover:bg-violet-700 transition disabled:bg-violet-400 shadow-md mt-4"
                        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    >
                        {isSubmitting ? 'Submitting Record...' : 'Register External Provider'}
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

// --- Supplier List/Table Component ---
const SupplierTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [supplierList, setSupplierList] = useState<SupplierRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const supplierCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/suppliers`);

    useEffect(() => {
        if (!userId) return;

        const supplierQuery = query(supplierCollectionRef);

        console.log("Listening to Approved Supplier List...");

        const unsubscribe = onSnapshot(supplierQuery, (snapshot) => {
            const list: SupplierRecord[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<SupplierRecord, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            // Sort by creation time, descending (newest first)
            list.sort((a, b) => b.created_at - a.created_at); 
            
            setSupplierList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to Supplier List:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    // Process list to include evaluation status for display/sorting
    const displayList = useMemo(() => {
        return supplierList.map(item => ({
            ...item,
            evaluation_status: getEvaluationStatus(item.re_evaluation_due)
        }));
    }, [supplierList]);


    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to remove this supplier from the list?")) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/suppliers/${id}`);
            await deleteDoc(docRef);
            console.log("Supplier record deleted:", id);
        } catch (error) {
            console.error("Error deleting supplier record:", error);
        }
    };
    
    const getStatusColor = (status: SupplierRecord['status']) => {
        switch (status) {
            case 'Approved': return 'bg-green-100 text-green-800';
            case 'Conditional': return 'bg-yellow-100 text-yellow-800';
            case 'Rejected': return 'bg-red-100 text-red-800';
            case 'Pending Review': return 'bg-gray-200 text-gray-800';
            default: return 'bg-gray-100 text-gray-600';
        }
    };
    
    const getReEvalColor = (status: 'Valid' | 'Review Soon' | 'Overdue') => {
        switch (status) {
            case 'Valid': return 'bg-green-100 text-green-800 border-green-400';
            case 'Review Soon': return 'bg-yellow-100 text-yellow-800 border-yellow-400';
            case 'Overdue': return 'bg-red-100 text-red-800 border-red-400';
            default: return 'bg-gray-100 text-gray-600 border-gray-400';
        }
    };


    if (isLoading) {
        return <div className="text-center p-10 text-lg text-violet-700">Checking External Provider Database...</div>;
    }

    return (
        <Card>
            <CardContent className="p-0">
                <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                    <List size={24} /> Approved Supplier Roster ({supplierList.length} Providers)
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4">Supplier/Scope</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance Notes</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Evaluation Dates</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Re-Eval Comp.</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {displayList.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 italic">
                                        No external providers registered yet.
                                    </td>
                                </tr>
                            ) : (
                                displayList.map((d) => (
                                    <motion.tr 
                                        key={d.id} 
                                        initial={{ opacity: 0, y: 10 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        transition={{ duration: 0.3 }}
                                        className="hover:bg-violet-50"
                                    >
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            <div className="font-semibold text-gray-900">{d.name}</div>
                                            <div className="text-xs text-violet-700 italic">{d.scope} ({d.supplier_id})</div>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-500 max-w-xs overflow-hidden truncate" title={d.performance_notes}>
                                            {d.performance_notes || 'No recent notes.'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(d.status)}`}>
                                                {d.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-center font-medium">
                                            <div>Last: {d.evaluation_date || 'N/A'}</div>
                                            <div>Due: {d.re_evaluation_due || 'N/A'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full border ${getReEvalColor(d.evaluation_status)}`}>
                                                {d.evaluation_status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button 
                                                onClick={() => handleDelete(d.id)}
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
                    <BarChart4 size={16} className="inline mr-2 text-violet-600"/> 
                    Monitoring external providers is a core control to ensure conformity of products and services.
                </div>
            </CardContent>
        </Card>
    );
};


// --- Main Page Component ---
const ApprovedSupplierListPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Approved Supplier List (HLS 8.4)">
             <div className="text-center p-20 text-lg text-purple-700 font-semibold">
                🚚 Verifying Authority to Access Vendor Records...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Approved Supplier List (HLS 8.4)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Supplier List is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Approved Supplier List (HLS 8.4)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-violet-900 flex items-center justify-center gap-3">
                        <Truck size={32} /> Approved External Provider List
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        Tracking selection, evaluation, and performance monitoring of suppliers (HLS 8.4).
                    </p>
                </header>

                <SupplierForm userId={userId} />
                <SupplierTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default ApprovedSupplierListPage;