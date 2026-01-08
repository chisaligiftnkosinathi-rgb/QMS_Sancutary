'use client';

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { 
    Users, Briefcase, Plus, Check, Clock, Edit, Trash2, Shield, Calendar
} from 'lucide-react';

// --- FIREBASE IMPORTS AND GLOBAL CONFIG SETUP ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, User } from 'firebase/auth';
import { 
    getFirestore, doc, onSnapshot, setLogLevel, collection, addDoc, query, getDocs, deleteDoc 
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
 * 👥 Personnel Data Model (HLS 7.1)
 */
interface Personnel {
    id: string; // Firestore document ID
    name: string;
    role: string;
    competency_status: 'Competent' | 'Needs Training' | 'Pending Review' | 'Retired';
    join_date: string; // ISO Date string (e.g., "2023-10-25")
    notes: string;
    created_at: number; // Timestamp for sorting
}

// --- Utility Components (Self-contained) ---

// Simple Card/CardContent implementation using Tailwind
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

// Simplified QMSLayout component placeholder
const QMSLayout = ({ children, title }: { children: React.ReactNode, title: string }) => (
    <div className="min-h-screen bg-gray-50 font-sans">
        {/* Simple Header for context */}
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

        return () => unsubscribe(); // Cleanup auth listener
    }, []);

    const isAuthenticated = !!user;
    const userId = user?.uid || null;

    return { isAuthenticated, userId, isAuthReady, user };
};


// --- Personnel Form Component ---
const PersonnelForm: React.FC<{ userId: string }> = ({ userId }) => {
    const [name, setName] = useState('');
    const [role, setRole] = useState('');
    const [status, setStatus] = useState<Personnel['competency_status']>('Pending Review');
    const [joinDate, setJoinDate] = useState(new Date().toISOString().split('T')[0]);
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const personnelCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/personnel`);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !role || !userId) {
            setMessage('Name and Role are required.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(personnelCollectionRef, {
                name,
                role,
                competency_status: status,
                join_date: joinDate,
                notes,
                created_at: Date.now(),
            });
            setMessage(`🕊️ Personnel "${name}" consecrated into the Register.`);
            setName('');
            setRole('');
            setNotes('');
        } catch (error) {
            console.error("Error adding personnel:", error);
            setMessage('Error consecrating record. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8">
            <CardContent>
                <h3 className="text-2xl font-bold text-blue-800 mb-4 flex items-center gap-2">
                    <Plus size={24} /> Consecrate New Soul (HLS 7.1)
                </h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
                    />
                    <input
                        type="text"
                        placeholder="Role/Title"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
                    />
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as Personnel['competency_status'])}
                        className="p-3 border rounded-lg focus:ring-blue-500 focus:border-blue-500 transition appearance-none bg-white"
                    >
                        <option value="Competent">Competent</option>
                        <option value="Needs Training">Needs Training</option>
                        <option value="Pending Review">Pending Review</option>
                        <option value="Retired">Retired</option>
                    </select>
                    <div className="flex items-center space-x-2 p-1 border rounded-lg bg-white">
                        <Calendar size={20} className="text-gray-400 ml-2" />
                        <input
                            type="date"
                            value={joinDate}
                            onChange={(e) => setJoinDate(e.target.value)}
                            required
                            className="w-full p-2 border-none rounded-lg focus:outline-none"
                        />
                    </div>
                    <textarea
                        placeholder="Notes (e.g., core function, special skills)"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={3}
                        className="md:col-span-2 p-3 border rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
                    />
                    <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        className="md:col-span-2 bg-blue-600 text-white font-bold p-3 rounded-lg hover:bg-blue-700 transition disabled:bg-blue-400 shadow-md"
                        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    >
                        {isSubmitting ? 'Sealing Record...' : 'Add Personnel Record'}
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

// --- Personnel List/Table Component ---
const PersonnelTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [personnelList, setPersonnelList] = useState<Personnel[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const personnelCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/personnel`);

    useEffect(() => {
        if (!userId) return;

        // Query the collection (ordering by creation time for consistency)
        const personnelQuery = query(personnelCollectionRef);

        console.log("Listening to Personnel Register...");

        const unsubscribe = onSnapshot(personnelQuery, (snapshot) => {
            const list: Personnel[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<Personnel, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            // Sort by creation time, descending (newest first)
            list.sort((a, b) => b.created_at - a.created_at); 
            
            setPersonnelList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to Personnel Register:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this personnel record? This action cannot be undone.")) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/personnel/${id}`);
            await deleteDoc(docRef);
            console.log("Personnel record deleted:", id);
        } catch (error) {
            console.error("Error deleting personnel record:", error);
        }
    };
    
    const getStatusColor = (status: Personnel['competency_status']) => {
        switch (status) {
            case 'Competent': return 'bg-green-100 text-green-800 border-green-400';
            case 'Needs Training': return 'bg-red-100 text-red-800 border-red-400';
            case 'Pending Review': return 'bg-yellow-100 text-yellow-800 border-yellow-400';
            case 'Retired': return 'bg-gray-100 text-gray-600 border-gray-400';
            default: return 'bg-gray-100 text-gray-800 border-gray-400';
        }
    };

    if (isLoading) {
        return <div className="text-center p-10 text-lg text-blue-700">Retrieving Consecrated Records...</div>;
    }

    return (
        <Card>
            <CardContent className="p-0">
                <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                    <Users size={24} /> Personnel Roster ({personnelList.length} Souls)
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Join Date</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Competency Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {personnelList.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500 italic">
                                        No personnel records consecrated yet.
                                    </td>
                                </tr>
                            ) : (
                                personnelList.map((p) => (
                                    <motion.tr 
                                        key={p.id} 
                                        initial={{ opacity: 0, y: 10 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        transition={{ duration: 0.3 }}
                                        className="hover:bg-blue-50"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{p.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.role}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.join_date}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(p.competency_status)}`}>
                                                {p.competency_status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            {/* <button className="text-indigo-600 hover:text-indigo-900"><Edit size={16} /></button> */}
                                            <button 
                                                onClick={() => handleDelete(p.id)}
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
                    <Shield size={16} className="inline mr-2 text-blue-600"/> 
                    Data is secured and managed in real-time under your user ID: {userId}
                </div>
            </CardContent>
        </Card>
    );
};


// --- Main Page Component ---
const PersonnelRegisterPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Personnel Register (HLS 7.1)">
             <div className="text-center p-20 text-lg text-purple-700 font-semibold">
                🕊️ Verifying Authority to Access Personnel Register...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Personnel Register (HLS 7.1)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Personnel Register is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Personnel Register (HLS 7.1)">
            <motion.main 
                className="p-8 space-y-8 max-w-6xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-blue-900 flex items-center justify-center gap-3">
                        <Users size={32} /> Personnel Register: Consecrated Souls
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        Stewardship of competence, training, and spiritual authority within the QMS.
                    </p>
                </header>

                <PersonnelForm userId={userId} />
                <PersonnelTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default PersonnelRegisterPage;