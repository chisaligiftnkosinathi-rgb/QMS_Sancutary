'use client';

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    TrendingUp, Search, Plus, Trash2, Edit, Save, CheckCircle, FileText, Target, Users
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
 * ✨ Improvement Idea Model (HLS 10.3)
 */
interface ImprovementIdea {
    id: string; // Firestore document ID
    idea_id: string; // Unique reference (e.g., CI-2025-001)
    title: string; // Short description
    description: string; // Detailed description/business case
    source: 'Employee Suggestion' | 'Management Review Output' | 'CAR Trend Analysis' | 'Audit Recommendation' | 'Other'; // Source of the idea
    objective_target: string; // Specific measurable goal (e.g., "Reduce cycle time by 10%")
    owner: string; // Responsible person
    status: 'Proposed' | 'In Progress' | 'Implemented' | 'Archived';
    completion_date: string; // Date the idea was implemented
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


// --- Improvement Form Component ---
const ImprovementForm: React.FC<{ userId: string, nextIdeaId: string }> = ({ userId, nextIdeaId }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [source, setSource] = useState<ImprovementIdea['source']>('Employee Suggestion');
    const [objectiveTarget, setObjectiveTarget] = useState('');
    const [owner, setOwner] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const ideaCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/continual_improvement`);

    const resetForm = useCallback(() => {
        setTitle('');
        setDescription('');
        setSource('Employee Suggestion');
        setObjectiveTarget('');
        setOwner('');
        setMessage('');
    }, []);

    useEffect(() => {
        if (isAdding) {
            resetForm();
        }
    }, [isAdding, resetForm]);
    

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !description || !objectiveTarget || !owner) {
            setMessage('Title, Description, Objective, and Owner are required.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(ideaCollectionRef, {
                idea_id: nextIdeaId,
                title: title,
                description: description,
                source: source,
                objective_target: objectiveTarget,
                owner: owner,
                status: 'Proposed',
                completion_date: '',
                created_at: Date.now(),
            } as Omit<ImprovementIdea, 'id'>);
            
            setMessage(`🚀 Improvement idea "${nextIdeaId}" logged successfully!`);
            setIsAdding(false);
            resetForm();
        } catch (error) {
            console.error("Error logging improvement idea:", error);
            setMessage('Error logging improvement idea. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-emerald-600">
            <CardContent>
                <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-bold text-emerald-800 flex items-center gap-2">
                        <TrendingUp size={24} /> Log New Improvement Idea (HLS 10.3)
                    </h3>
                    <motion.button
                        onClick={() => setIsAdding(!isAdding)}
                        className="bg-emerald-500 text-white font-bold p-2 rounded-full hover:bg-emerald-600 transition shadow-md"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        {isAdding ? <FileText size={20} /> : <Plus size={20} />}
                    </motion.button>
                </div>
                
                <AnimatePresence>
                {isAdding && (
                    <motion.form 
                        onSubmit={handleSubmit} 
                        className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 p-4 border rounded-lg bg-emerald-50"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <input
                            type="text"
                            placeholder="Idea Title (e.g., Streamline Documentation Process)"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            className="md:col-span-2 p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                        />
                        <input
                            type="text"
                            placeholder="Responsible Owner"
                            value={owner}
                            onChange={(e) => setOwner(e.target.value)}
                            required
                            className="p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                        />
                         <select
                            value={source}
                            onChange={(e) => setSource(e.target.value as ImprovementIdea['source'])}
                            className="p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition appearance-none bg-white"
                        >
                            <option value="Employee Suggestion">Employee Suggestion</option>
                            <option value="Management Review Output">Management Review Output</option>
                            <option value="CAR Trend Analysis">CAR Trend Analysis</option>
                            <option value="Audit Recommendation">Audit Recommendation</option>
                            <option value="Other">Other</option>
                        </select>
                        
                        <textarea
                            placeholder="Detailed Description / Business Case for the improvement."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={2}
                            required
                            className="md:col-span-2 p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                        />
                        <textarea
                            placeholder="Measurable Objective/Target (e.g., 'Reduce training time by 20% by Q3')"
                            value={objectiveTarget}
                            onChange={(e) => setObjectiveTarget(e.target.value)}
                            rows={2}
                            required
                            className="md:col-span-2 p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                        />


                        <motion.button
                            type="submit"
                            disabled={isSubmitting}
                            className="md:col-span-4 bg-emerald-600 text-white font-bold p-3 rounded-lg hover:bg-emerald-700 transition disabled:bg-emerald-400 shadow-md mt-2"
                            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                        >
                            {isSubmitting ? 'Logging Idea...' : 'Propose Improvement Idea'}
                        </motion.button>
                        {message && (
                            <p className="md:col-span-4 mt-2 text-center font-semibold text-emerald-600">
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


// --- Improvement Detail Modal (Update Progress) Component ---
const ImprovementDetailModal: React.FC<{ idea: ImprovementIdea, onClose: () => void, userId: string }> = ({ idea, onClose, userId }) => {
    const [currentIdea, setCurrentIdea] = useState<ImprovementIdea>(idea);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');
    
    const isImplemented = currentIdea.status === 'Implemented';

    const handleUpdate = (field: keyof ImprovementIdea, value: any) => {
        setCurrentIdea(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        setMessage('');

        try {
            const ideaDocRef = doc(db, `/artifacts/${appId}/users/${userId}/continual_improvement/${currentIdea.id}`);
            
            let finalIdea = { ...currentIdea };
            
            // Auto-set completion date if moving to Implemented
            if (finalIdea.status === 'Implemented' && !finalIdea.completion_date) {
                finalIdea.completion_date = new Date().toISOString().substring(0, 10);
            }
            
            // Prepare data for Firestore: exclude the 'id' field
            const { id, created_at, ...dataToSave } = finalIdea;

            await setDoc(ideaDocRef, { ...dataToSave, created_at });
            setMessage('Improvement idea updated successfully!');
            setTimeout(onClose, 1500); 
        } catch (error) {
            console.error("Error saving idea:", error);
            setMessage('Error saving idea. Check console.');
        } finally {
            setIsSaving(false);
        }
    };
    
    const getStatusColor = (status: ImprovementIdea['status']) => {
        switch (status) {
            case 'Proposed': return 'bg-gray-100 text-gray-700';
            case 'In Progress': return 'bg-blue-100 text-blue-800';
            case 'Implemented': return 'bg-green-100 text-green-800';
            case 'Archived': return 'bg-red-100 text-red-700';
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
                className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative"
                initial={{ y: 50, scale: 0.9 }}
                animate={{ y: 0, scale: 1 }}
                exit={{ y: 50, scale: 0.9 }}
            >
                <div className="sticky top-0 p-6 border-b bg-emerald-50 flex justify-between items-center z-10">
                    <h2 className="text-3xl font-bold text-emerald-800">{currentIdea.idea_id} - {currentIdea.title}</h2>
                    <motion.button 
                        onClick={onClose}
                        className="p-2 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 transition"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <X size={20} />
                    </motion.button>
                </div>
                
                <CardContent className="space-y-6">
                    {/* Header Details */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b">
                        <div className="font-semibold text-gray-700">Source: <span className="font-normal text-gray-900 block mt-1">{currentIdea.source}</span></div>
                        <div className="font-semibold text-gray-700">Owner: <span className="font-normal text-gray-900 block mt-1">{currentIdea.owner}</span></div>
                        <div className="font-semibold text-gray-700">Creation Date: <span className="font-normal text-gray-900 block mt-1">{new Date(currentIdea.created_at).toLocaleDateString()}</span></div>
                        <div className="font-semibold text-gray-700">Completion Date: <span className="font-normal text-gray-900 block mt-1">{currentIdea.completion_date || 'N/A'}</span></div>
                    </div>
                    
                    {/* Description & Objective */}
                    <div className="space-y-4">
                        <div className="p-4 border rounded-lg bg-gray-50">
                            <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-1"><FileText size={16} /> Idea Details:</h4>
                            <p className="text-gray-700 italic">{currentIdea.description}</p>
                        </div>
                        <div className="p-4 border rounded-lg bg-yellow-50">
                            <h4 className="font-bold text-yellow-800 mb-2 flex items-center gap-1"><Target size={16} /> Objective/Target:</h4>
                            <p className="text-gray-700 font-semibold">{currentIdea.objective_target}</p>
                        </div>
                    </div>

                    {/* Status Update */}
                    <div className="grid grid-cols-3 gap-4 border-t pt-4">
                        <div className="flex flex-col space-y-1">
                            <label className="text-sm font-medium text-gray-600">Update Status</label>
                            <select 
                                value={currentIdea.status} 
                                onChange={(e) => handleUpdate('status', e.target.value as ImprovementIdea['status'])}
                                className={`p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition appearance-none bg-white ${getStatusColor(currentIdea.status)}`}
                                disabled={isImplemented}
                            >
                                <option value="Proposed">Proposed</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Implemented">Implemented</option>
                                <option value="Archived">Archived</option>
                            </select>
                        </div>
                        <div className="col-span-2 flex items-end">
                             <motion.button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="w-full bg-emerald-600 text-white font-bold p-3 rounded-lg hover:bg-emerald-700 transition disabled:bg-emerald-400 shadow-md"
                                whileHover={{ scale: isSaving ? 1 : 1.02 }}
                                whileTap={{ scale: isSaving ? 1 : 0.98 }}
                            >
                                <Save size={20} className="inline mr-2" /> {isSaving ? 'Saving Changes...' : 'Save Updates'}
                            </motion.button>
                        </div>
                    </div>

                    {message && <p className={`mt-4 text-center font-semibold ${isImplemented ? 'text-green-600' : 'text-red-500'}`}>{message}</p>}
                    
                </CardContent>
            </motion.div>
        </motion.div>
    );
};


// --- Improvement Log Table Component ---
const ImprovementTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [ideaList, setIdeaList] = useState<ImprovementIdea[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedIdea, setSelectedIdea] = useState<ImprovementIdea | null>(null);

    const ideaCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/continual_improvement`);
    
    // Calculate the next Idea ID
    const nextIdeaId = useMemo(() => {
        const year = new Date().getFullYear();
        const activeIdeas = ideaList.filter(idea => idea.idea_id.startsWith(`CI-${year}`));
        const lastIndex = activeIdeas.length > 0 
            ? Math.max(...activeIdeas.map(i => parseInt(i.idea_id.slice(-3))))
            : 0;
        return `CI-${year}-${String(lastIndex + 1).padStart(3, '0')}`;
    }, [ideaList]);

    useEffect(() => {
        if (!userId) return;

        const ideaQuery = query(ideaCollectionRef);

        console.log("Listening to Continual Improvement Log...");

        const unsubscribe = onSnapshot(ideaQuery, (snapshot) => {
            const list: ImprovementIdea[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<ImprovementIdea, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            // Sort by status (Proposed first) then creation time (newest first)
            const statusOrder: Record<ImprovementIdea['status'], number> = { 'Proposed': 1, 'In Progress': 2, 'Implemented': 3, 'Archived': 4 };
            list.sort((a, b) => {
                if (a.status !== b.status) {
                    return statusOrder[a.status] - statusOrder[b.status];
                }
                return b.created_at - a.created_at; 
            });
            
            setIdeaList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to Improvement Log:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    const getStatusColor = (status: ImprovementIdea['status']) => {
        switch (status) {
            case 'Proposed': return 'bg-gray-100 text-gray-700';
            case 'In Progress': return 'bg-blue-100 text-blue-800';
            case 'Implemented': return 'bg-green-100 text-green-800';
            case 'Archived': return 'bg-red-100 text-red-700';
        }
    };


    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this Improvement Idea?")) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/continual_improvement/${id}`);
            await deleteDoc(docRef);
            console.log("Improvement idea deleted:", id);
        } catch (error) {
            console.error("Error deleting idea:", error);
        }
    };
    

    if (isLoading) {
        return <div className="text-center p-10 text-lg text-emerald-700">Loading Continual Improvement Log...</div>;
    }

    return (
        <>
            <ImprovementForm userId={userId} nextIdeaId={nextIdeaId} />

            <Card>
                <CardContent className="p-0">
                    <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                        <Target size={24} /> Improvement Project Tracker ({ideaList.length} Initiatives)
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">ID & Source</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-2/5">Idea & Objective</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Owner</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {ideaList.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-4 text-center text-gray-500 italic">
                                            No improvement ideas have been logged yet.
                                        </td>
                                    </tr>
                                ) : (
                                    ideaList.map((idea) => (
                                        <motion.tr 
                                            key={idea.id} 
                                            initial={{ opacity: 0, y: 10 }} 
                                            animate={{ opacity: 1, y: 0 }} 
                                            transition={{ duration: 0.3 }}
                                            className="hover:bg-emerald-50"
                                        >
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                <div className="font-bold text-gray-900">{idea.idea_id}</div>
                                                <div className="text-xs text-gray-600">Source: {idea.source}</div>
                                                <div className="text-xs text-gray-600">Created: {new Date(idea.created_at).toLocaleDateString()}</div>
                                            </td>
                                            <td className="px-6 py-4 text-xs text-gray-600 max-w-sm">
                                                <div className="font-semibold text-gray-800 truncate" title={idea.title}>{idea.title}</div>
                                                <div className="italic text-emerald-600 truncate pt-1" title={idea.objective_target}>Target: {idea.objective_target}</div>
                                            </td>
                                            <td className="px-6 py-4 text-center text-xs font-semibold text-gray-700">
                                                {idea.owner}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(idea.status)}`}>
                                                    {idea.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                <button 
                                                    onClick={() => setSelectedIdea(idea)}
                                                    className="text-emerald-600 hover:text-emerald-900 p-1 rounded-full hover:bg-emerald-100 transition"
                                                    title="View / Update Progress"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(idea.id)}
                                                    className="text-gray-400 hover:text-red-600 p-1 rounded-full hover:bg-gray-50 transition"
                                                    title="Delete Idea"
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
                        <CheckCircle size={16} className="inline mr-2 text-emerald-600"/> 
                        HLS 10.3 requires the organization to continually improve the suitability, adequacy, and effectiveness of the QMS.
                    </div>
                </CardContent>
                
                <AnimatePresence>
                    {selectedIdea && (
                        <ImprovementDetailModal 
                            idea={selectedIdea} 
                            onClose={() => setSelectedIdea(null)}
                            userId={userId}
                        />
                    )}
                </AnimatePresence>
            </Card>
        </>
    );
};


// --- Main Page Component ---
const ContinualImprovementPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Continual Improvement Tracker (HLS 10.3)">
             <div className="text-center p-20 text-lg text-emerald-700 font-semibold">
                ✨ Accessing Improvement Initiatives...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Continual Improvement Tracker (HLS 10.3)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Improvement Tracker is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Continual Improvement Tracker (HLS 10.3)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-emerald-900 flex items-center justify-center gap-3">
                        <TrendingUp size={32} /> Continual Improvement Tracker
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        Capturing and driving proactive initiatives to optimize your Quality Management System (HLS 10.3).
                    </p>
                </header>

                <ImprovementTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default ContinualImprovementPage;