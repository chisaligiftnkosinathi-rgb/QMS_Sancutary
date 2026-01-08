'use client';

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { 
    Package, Plus, Trash2, Calendar, Target, ListChecks, CheckCircle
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
 * 📦 Operation Record Model (HLS 8.1)
 */
interface OperationRecord {
    id: string; // Firestore document ID
    project_name: string;
    responsible: string;
    start_date: string; // ISO Date string
    target_date: string; // ISO Date string
    requirements_scope: string; // Key requirements or scope definition
    status: 'Planned' | 'In Progress' | 'Completed' | 'Held' | 'Cancelled';
    created_at: number; // Timestamp for sorting
}

// Helper to calculate days remaining
const getDaysRemaining = (targetDate: string): number | 'N/A' => {
    if (!targetDate) return 'N/A';
    const target = new Date(targetDate);
    const today = new Date();
    // Set time to midnight for accurate day calculation
    target.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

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


// --- Operation Form Component ---
const OperationForm: React.FC<{ userId: string }> = ({ userId }) => {
    const [projectName, setProjectName] = useState('');
    const [responsible, setResponsible] = useState('');
    const [startDate, setStartDate] = useState(new Date().toISOString().substring(0, 10));
    const [targetDate, setTargetDate] = useState('');
    const [scope, setScope] = useState('');
    const [status, setStatus] = useState<OperationRecord['status']>('Planned');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const operationCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/operations`);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!projectName || !responsible || !startDate || !targetDate || !userId) {
            setMessage('Project Name, Responsible Party, Start Date, and Target Date are required.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(operationCollectionRef, {
                project_name: projectName,
                responsible: responsible,
                start_date: startDate,
                target_date: targetDate,
                requirements_scope: scope,
                status,
                created_at: Date.now(),
            });
            setMessage(`🕊️ Operation "${projectName}" consecrated into the Control Plan.`);
            setProjectName('');
            setResponsible('');
            setScope('');
            setTargetDate('');
            setStatus('Planned');
        } catch (error) {
            console.error("Error adding operation record:", error);
            setMessage('Error consecrating operation record. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-purple-500">
            <CardContent>
                <h3 className="text-2xl font-bold text-purple-800 mb-4 flex items-center gap-2">
                    <Plus size={24} /> Consecrate New Operation (HLS 8.1)
                </h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input
                        type="text"
                        placeholder="Process/Project Name"
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-purple-500 focus:border-purple-500 transition col-span-2"
                    />
                    <input
                        type="text"
                        placeholder="Responsible Person/Team"
                        value={responsible}
                        onChange={(e) => setResponsible(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-purple-500 focus:border-purple-500 transition col-span-2"
                    />
                    
                    {/* Start Date */}
                    <div className="flex flex-col space-y-1">
                        <label className="text-xs font-medium text-gray-600">Start Date:</label>
                        <div className="flex items-center space-x-2 p-1 border rounded-lg bg-white">
                            <Calendar size={20} className="text-gray-400 ml-2" />
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                required
                                className="w-full p-2 border-none rounded-lg focus:outline-none"
                            />
                        </div>
                    </div>
                    
                    {/* Target Date */}
                    <div className="flex flex-col space-y-1">
                        <label className="text-xs font-medium text-gray-600">Target Completion Date:</label>
                        <div className="flex items-center space-x-2 p-1 border rounded-lg bg-white">
                            <Target size={20} className="text-gray-400 ml-2" />
                            <input
                                type="date"
                                value={targetDate}
                                onChange={(e) => setTargetDate(e.target.value)}
                                required
                                className="w-full p-2 border-none rounded-lg focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col space-y-1 col-span-2">
                        <label className="text-xs font-medium text-gray-600">Current Status:</label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value as OperationRecord['status'])}
                            className="p-3 border rounded-lg focus:ring-purple-500 focus:border-purple-500 transition appearance-none bg-white h-[44px]"
                        >
                            <option value="Planned">Planned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                            <option value="Held">Held (On Hold)</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                    
                    <textarea
                        placeholder="Key Requirements/Scope Definition"
                        value={scope}
                        onChange={(e) => setScope(e.target.value)}
                        rows={3}
                        required
                        className="md:col-span-4 p-3 border rounded-lg focus:ring-purple-500 focus:border-purple-500 transition"
                    />
                    <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        className="md:col-span-4 bg-purple-600 text-white font-bold p-3 rounded-lg hover:bg-purple-700 transition disabled:bg-purple-400 shadow-md"
                        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    >
                        {isSubmitting ? 'Sealing Operation...' : 'Add Operation to Control Plan'}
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

// --- Operation List/Table Component ---
const OperationTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [operationList, setOperationList] = useState<OperationRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const operationCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/operations`);

    useEffect(() => {
        if (!userId) return;

        const operationQuery = query(operationCollectionRef);

        console.log("Listening to Operational Control Plan...");

        const unsubscribe = onSnapshot(operationQuery, (snapshot) => {
            const list: OperationRecord[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<OperationRecord, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            // Sort by target date, oldest (soonest) first
            list.sort((a, b) => new Date(a.target_date).getTime() - new Date(b.target_date).getTime()); 
            
            setOperationList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to Operational Control Plan:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this operation record?")) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/operations/${id}`);
            await deleteDoc(docRef);
            console.log("Operation record deleted:", id);
        } catch (error) {
            console.error("Error deleting operation record:", error);
        }
    };
    
    const getStatusColor = (status: OperationRecord['status']) => {
        switch (status) {
            case 'Planned': return 'bg-blue-100 text-blue-800 border-blue-400';
            case 'In Progress': return 'bg-yellow-100 text-yellow-800 border-yellow-400';
            case 'Completed': return 'bg-green-100 text-green-800 border-green-400';
            case 'Held': return 'bg-orange-100 text-orange-800 border-orange-400';
            case 'Cancelled': return 'bg-gray-200 text-gray-600 border-gray-400';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    
    const getDaysColor = (days: number | 'N/A') => {
        if (typeof days === 'string') return 'text-gray-500';
        if (days < 0) return 'text-red-600 font-bold';
        if (days <= 30) return 'text-orange-600 font-semibold';
        return 'text-green-600';
    };


    if (isLoading) {
        return <div className="text-center p-10 text-lg text-purple-700">Indexing the Operational Mandates...</div>;
    }

    return (
        <Card>
            <CardContent className="p-0">
                <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                    <ListChecks size={24} /> Active Operational Control Plan ({operationList.length} Processes)
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project/Process</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Responsible/Scope</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Dates (Start/Target)</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Time Rem.</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {operationList.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 italic">
                                        No operational projects or processes defined yet.
                                    </td>
                                </tr>
                            ) : (
                                operationList.map((op) => {
                                    const daysRemaining = getDaysRemaining(op.target_date);
                                    return (
                                        <motion.tr 
                                            key={op.id} 
                                            initial={{ opacity: 0, y: 10 }} 
                                            animate={{ opacity: 1, y: 0 }} 
                                            transition={{ duration: 0.3 }}
                                            className="hover:bg-purple-50"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{op.project_name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500 max-w-xs overflow-hidden truncate">
                                                <div className="font-medium text-gray-700">{op.responsible}</div>
                                                <div className="text-xs text-gray-400 italic" title={op.requirements_scope}>{op.requirements_scope}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-xs text-center">
                                                <div className="text-gray-900">Start: {op.start_date}</div>
                                                <div className="text-purple-600 font-semibold">Target: {op.target_date}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                                                <span className={`${getDaysColor(daysRemaining)}`}>
                                                    {daysRemaining !== 'N/A' 
                                                        ? (daysRemaining < 0 ? `${Math.abs(daysRemaining)} Days Overdue` : `${daysRemaining} Days Left`)
                                                        : 'N/A'
                                                    }
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(op.status)}`}>
                                                    {op.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                <button 
                                                    onClick={() => handleDelete(op.id)}
                                                    className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50 transition"
                                                    title="Delete Record"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </motion.tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-6 text-sm text-gray-500 border-t mt-4">
                    <ListChecks size={16} className="inline mr-2 text-purple-600"/> 
                    The Control Plan establishes the necessary planning and control for the provision of products and services.
                </div>
            </CardContent>
        </Card>
    );
};


// --- Main Page Component ---
const OperationControlPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Operational Planning (HLS 8.1)">
             <div className="text-center p-20 text-lg text-purple-700 font-semibold">
                🕊️ Verifying Authority to Access Operational Mandates...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Operational Planning (HLS 8.1)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Operational Control Chamber is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Operational Planning (HLS 8.1)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-purple-900 flex items-center justify-center gap-3">
                        <Package size={32} /> Operational Planning & Control
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        Establishing the processes needed for the provision of products and services (Clause 8.1).
                    </p>
                </header>

                <OperationForm userId={userId} />
                <OperationTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default OperationControlPage;