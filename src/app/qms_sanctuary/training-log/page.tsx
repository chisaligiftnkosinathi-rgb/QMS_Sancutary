'use client';

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { 
    Clock, Users, BookOpen, Plus, Trash2, Calendar, FileText, CheckCircle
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
 * 📚 Training Log Data Model (HLS 7.2)
 */
interface TrainingLog {
    id: string; // Firestore document ID
    personnel_name: string; // The person trained
    topic: string; // The subject of the training
    date_completed: string; // ISO Date string (e.g., "2023-10-25")
    renewal_due: string; // ISO Date string for competence renewal
    training_method: 'Internal' | 'External' | 'On-the-Job' | 'Self-Study';
    notes: string;
    created_at: number; // Timestamp for sorting
}

// Helper to determine the status based on the renewal date
const getTrainingStatus = (renewalDate: string): 'Complete' | 'Due Soon' | 'Overdue' => {
    const today = new Date();
    const renewal = new Date(renewalDate);
    const differenceInDays = (renewal.getTime() - today.getTime()) / (1000 * 3600 * 24);

    if (differenceInDays < 0) return 'Overdue';
    if (differenceInDays <= 90) return 'Due Soon'; // Within 90 days
    return 'Complete';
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


// --- Training Log Form Component ---
const TrainingForm: React.FC<{ userId: string }> = ({ userId }) => {
    const [name, setName] = useState('');
    const [topic, setTopic] = useState('');
    const [completedDate, setCompletedDate] = useState(new Date().toISOString().split('T')[0]);
    const [renewalDate, setRenewalDate] = useState(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]); // Default 1 year renewal
    const [method, setMethod] = useState<TrainingLog['training_method']>('Internal');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const trainingCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/training_log`);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !topic || !userId) {
            setMessage('Personnel Name and Topic are required.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(trainingCollectionRef, {
                personnel_name: name,
                topic,
                date_completed: completedDate,
                renewal_due: renewalDate,
                training_method: method,
                notes,
                created_at: Date.now(),
            });
            setMessage(`🕊️ Training record for "${name}" on "${topic}" sealed.`);
            setName('');
            setTopic('');
            setNotes('');
        } catch (error) {
            console.error("Error adding training record:", error);
            setMessage('Error sealing training record. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-amber-500">
            <CardContent>
                <h3 className="text-2xl font-bold text-amber-800 mb-4 flex items-center gap-2">
                    <Plus size={24} /> Consecrate New Training Record (HLS 7.2)
                </h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                        type="text"
                        placeholder="Personnel Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-amber-500 focus:border-amber-500 transition"
                    />
                    <input
                        type="text"
                        placeholder="Training Topic/Standard"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-amber-500 focus:border-amber-500 transition"
                    />
                    <select
                        value={method}
                        onChange={(e) => setMethod(e.target.value as TrainingLog['training_method'])}
                        className="p-3 border rounded-lg focus:ring-amber-500 focus:border-amber-500 transition appearance-none bg-white"
                    >
                        <option value="Internal">Internal (In-House)</option>
                        <option value="External">External (Certified)</option>
                        <option value="On-the-Job">On-the-Job (OJT)</option>
                        <option value="Self-Study">Self-Study (Controlled)</option>
                    </select>

                    <div className="flex items-center space-x-2 p-1 border rounded-lg bg-white">
                        <CheckCircle size={20} className="text-gray-400 ml-2" />
                        <label className="text-sm text-gray-600">Completed:</label>
                        <input
                            type="date"
                            value={completedDate}
                            onChange={(e) => setCompletedDate(e.target.value)}
                            required
                            className="w-full p-2 border-none rounded-lg focus:outline-none"
                        />
                    </div>
                    <div className="flex items-center space-x-2 p-1 border rounded-lg bg-white">
                        <Calendar size={20} className="text-gray-400 ml-2" />
                        <label className="text-sm text-gray-600">Renewal Due:</label>
                        <input
                            type="date"
                            value={renewalDate}
                            onChange={(e) => setRenewalDate(e.target.value)}
                            required
                            className="w-full p-2 border-none rounded-lg focus:outline-none"
                        />
                    </div>
                    
                    <textarea
                        placeholder="Notes (e.g., test score, competence verification method)"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={2}
                        className="md:col-span-3 p-3 border rounded-lg focus:ring-amber-500 focus:border-amber-500 transition"
                    />
                    <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        className="md:col-span-3 bg-amber-600 text-white font-bold p-3 rounded-lg hover:bg-amber-700 transition disabled:bg-amber-400 shadow-md"
                        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    >
                        {isSubmitting ? 'Sealing Record...' : 'Log Training Event'}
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

// --- Training Log List/Table Component ---
const TrainingTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [trainingList, setTrainingList] = useState<TrainingLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const trainingCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/training_log`);

    useEffect(() => {
        if (!userId) return;

        const trainingQuery = query(trainingCollectionRef);

        console.log("Listening to Training Log Register...");

        const unsubscribe = onSnapshot(trainingQuery, (snapshot) => {
            const list: TrainingLog[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<TrainingLog, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            // Sort by creation time, descending (newest first)
            list.sort((a, b) => b.created_at - a.created_at); 
            
            setTrainingList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to Training Log:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    // Process list to include status for display/sorting
    const displayList = useMemo(() => {
        return trainingList.map(item => ({
            ...item,
            status: getTrainingStatus(item.renewal_due)
        }));
    }, [trainingList]);


    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this training record? This action cannot be undone.")) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/training_log/${id}`);
            await deleteDoc(docRef);
            console.log("Training record deleted:", id);
        } catch (error) {
            console.error("Error deleting training record:", error);
        }
    };
    
    const getStatusColor = (status: 'Complete' | 'Due Soon' | 'Overdue') => {
        switch (status) {
            case 'Complete': return 'bg-green-100 text-green-800 border-green-400';
            case 'Due Soon': return 'bg-yellow-100 text-yellow-800 border-yellow-400';
            case 'Overdue': return 'bg-red-100 text-red-800 border-red-400';
            default: return 'bg-gray-100 text-gray-600 border-gray-400';
        }
    };

    if (isLoading) {
        return <div className="text-center p-10 text-lg text-amber-700">Awaiting the Scrolls of Competence...</div>;
    }

    return (
        <Card>
            <CardContent className="p-0">
                <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                    <BookOpen size={24} /> Competence Register ({trainingList.length} Records)
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Personnel</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Topic</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completed</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Renewal Due</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {displayList.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 italic">
                                        No training records consecrated yet.
                                    </td>
                                </tr>
                            ) : (
                                displayList.map((t) => (
                                    <motion.tr 
                                        key={t.id} 
                                        initial={{ opacity: 0, y: 10 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        transition={{ duration: 0.3 }}
                                        className="hover:bg-amber-50"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{t.personnel_name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{t.topic}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{t.date_completed}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold"
                                            style={{ color: t.status === 'Overdue' ? '#dc2626' : t.status === 'Due Soon' ? '#d97706' : '#16a34a' }}>
                                            {t.renewal_due}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(t.status)}`}>
                                                {t.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button 
                                                onClick={() => handleDelete(t.id)}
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
                    <Clock size={16} className="inline mr-2 text-amber-600"/> 
                    Competence tracking ensures all are fit for service.
                </div>
            </CardContent>
        </Card>
    );
};


// --- Main Page Component ---
const TrainingLogPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Training & Competence Log (HLS 7.2)">
             <div className="text-center p-20 text-lg text-purple-700 font-semibold">
                🕊️ Verifying Authority to Access Competence Scrolls...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Training & Competence Log (HLS 7.2)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Training Log is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Training & Competence Log (HLS 7.2)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-amber-900 flex items-center justify-center gap-3">
                        <BookOpen size={32} /> Training & Competence Log (HLS 7.2)
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        The record of all preparation and refinement, ensuring the skills needed for the mission.
                    </p>
                </header>

                <TrainingForm userId={userId} />
                <TrainingTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default TrainingLogPage;