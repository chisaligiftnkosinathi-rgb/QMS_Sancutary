'use client';

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { 
    Code, Target, Settings, CheckCircle, Clock, XCircle, Trash2, Plus, Calendar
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
 * 🛠️ Design & Development Project Model (HLS 8.3)
 */
interface DesignProject {
    id: string; // Firestore document ID
    project_id: string; // Internal unique ID (e.g., D&D-2025-001)
    name: string; // Project Name/Description
    manager: string; // Person Responsible
    status: 'Initiated' | 'In Progress' | 'On Hold' | 'Completed' | 'Canceled';
    start_date: string; // Date
    target_completion_date: string; // Date
    input_doc_ref: string; // Reference to inputs (e.g., Document ID)
    review_date: string; // Date of formal design review
    verification_date: string; // Date of verification completion
    validation_date: string; // Date of validation completion
    output_doc_ref: string; // Reference to final design output document ID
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


// --- Project Form Component ---
const ProjectForm: React.FC<{ userId: string }> = ({ userId }) => {
    const [projectId, setProjectId] = useState('');
    const [name, setName] = useState('');
    const [manager, setManager] = useState('');
    const [status, setStatus] = useState<DesignProject['status']>('Initiated');
    const [startDate, setStartDate] = useState('');
    const [targetCompletionDate, setTargetCompletionDate] = useState('');
    const [inputDocRef, setInputDocRef] = useState('');
    const [reviewDate, setReviewDate] = useState('');
    const [verificationDate, setVerificationDate] = useState('');
    const [validationDate, setValidationDate] = useState('');
    const [outputDocRef, setOutputDocRef] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const projectCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/design_projects`);

    const resetForm = () => {
        setProjectId('');
        setName('');
        setManager('');
        setStatus('Initiated');
        setStartDate('');
        setTargetCompletionDate('');
        setInputDocRef('');
        setReviewDate('');
        setVerificationDate('');
        setValidationDate('');
        setOutputDocRef('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!projectId || !name || !manager || !userId) {
            setMessage('Project ID, Name, and Manager are required.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(projectCollectionRef, {
                project_id: projectId.toUpperCase(),
                name,
                manager,
                status,
                start_date: startDate,
                target_completion_date: targetCompletionDate,
                input_doc_ref: inputDocRef,
                review_date: reviewDate,
                verification_date: verificationDate,
                validation_date: validationDate,
                output_doc_ref: outputDocRef,
                created_at: Date.now(),
            } as Omit<DesignProject, 'id'>);
            setMessage(`✨ Design project "${name}" consecrated into the log.`);
            resetForm();
        } catch (error) {
            console.error("Error adding project record:", error);
            setMessage('Error consecrating project record. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-indigo-500">
            <CardContent>
                <h3 className="text-2xl font-bold text-indigo-800 mb-4 flex items-center gap-2">
                    <Plus size={24} /> Initiate New Design Project (HLS 8.3)
                </h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    {/* Primary Details */}
                    <input
                        type="text"
                        placeholder="Project ID (e.g., D&D-001)"
                        value={projectId}
                        onChange={(e) => setProjectId(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition md:col-span-2"
                    />
                    <input
                        type="text"
                        placeholder="Project Manager/Lead"
                        value={manager}
                        onChange={(e) => setManager(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition md:col-span-2"
                    />
                     <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as DesignProject['status'])}
                        className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition appearance-none bg-white md:col-span-2"
                    >
                        <option value="Initiated">Initiated</option>
                        <option value="In Progress">In Progress</option>
                        <option value="On Hold">On Hold</option>
                        <option value="Completed">Completed</option>
                        <option value="Canceled">Canceled</option>
                    </select>

                    <input
                        type="text"
                        placeholder="Project Name/Description"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition md:col-span-6"
                    />

                    {/* Date Controls */}
                    <div className="flex flex-col space-y-1">
                        <label className="text-xs font-medium text-gray-600">Start Date</label>
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition" />
                    </div>
                    <div className="flex flex-col space-y-1">
                        <label className="text-xs font-medium text-gray-600">Target Completion</label>
                        <input type="date" value={targetCompletionDate} onChange={(e) => setTargetCompletionDate(e.target.value)} className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition" />
                    </div>
                    
                    {/* Controls & Outputs */}
                    <input
                        type="text"
                        placeholder="Inputs Document Ref (HLS 8.3.3)"
                        value={inputDocRef}
                        onChange={(e) => setInputDocRef(e.target.value)}
                        className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition md:col-span-2"
                    />
                    <input
                        type="text"
                        placeholder="Review Date (HLS 8.3.4)"
                        onFocus={(e) => e.currentTarget.type = 'date'}
                        onBlur={(e) => e.currentTarget.type = 'text'}
                        value={reviewDate}
                        onChange={(e) => setReviewDate(e.target.value)}
                        className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                    />
                    <input
                        type="text"
                        placeholder="Verification Date (HLS 8.3.5)"
                        onFocus={(e) => e.currentTarget.type = 'date'}
                        onBlur={(e) => e.currentTarget.type = 'text'}
                        value={verificationDate}
                        onChange={(e) => setVerificationDate(e.target.value)}
                        className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                    />
                    <input
                        type="text"
                        placeholder="Validation Date (HLS 8.3.5)"
                        onFocus={(e) => e.currentTarget.type = 'date'}
                        onBlur={(e) => e.currentTarget.type = 'text'}
                        value={validationDate}
                        onChange={(e) => setValidationDate(e.target.value)}
                        className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                    />
                    <input
                        type="text"
                        placeholder="Outputs Document Ref (HLS 8.3.6)"
                        value={outputDocRef}
                        onChange={(e) => setOutputDocRef(e.target.value)}
                        className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition md:col-span-2"
                    />


                    <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        className="md:col-span-6 bg-indigo-600 text-white font-bold p-3 rounded-lg hover:bg-indigo-700 transition disabled:bg-indigo-400 shadow-md mt-4"
                        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    >
                        {isSubmitting ? 'Recording Project...' : 'Commit Design & Development Project'}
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

// --- Project List/Table Component ---
const ProjectTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [projectList, setProjectList] = useState<DesignProject[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const projectCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/design_projects`);

    useEffect(() => {
        if (!userId) return;

        const projectQuery = query(projectCollectionRef);

        console.log("Listening to Design Project Log...");

        const unsubscribe = onSnapshot(projectQuery, (snapshot) => {
            const list: DesignProject[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<DesignProject, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            // Sort by creation time, descending (newest first)
            list.sort((a, b) => b.created_at - a.created_at); 
            
            setProjectList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to Design Project Log:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    const getStatusColor = (status: DesignProject['status']) => {
        switch (status) {
            case 'Initiated': return 'bg-gray-200 text-gray-800';
            case 'In Progress': return 'bg-blue-100 text-blue-800';
            case 'On Hold': return 'bg-yellow-100 text-yellow-800';
            case 'Completed': return 'bg-green-100 text-green-800';
            case 'Canceled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-600';
        }
    };


    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this design project record?")) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/design_projects/${id}`);
            await deleteDoc(docRef);
            console.log("Design project record deleted:", id);
        } catch (error) {
            console.error("Error deleting design project record:", error);
        }
    };
    

    if (isLoading) {
        return <div className="text-center p-10 text-lg text-indigo-700">Accessing Design Records...</div>;
    }

    return (
        <Card>
            <CardContent className="p-0">
                <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                    <Target size={24} /> Design Project Roster ({projectList.length} Projects)
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4">Project Details</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Manager</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Control Dates (R/V/V)</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Target Date</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {projectList.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 italic">
                                        No design projects initiated yet.
                                    </td>
                                </tr>
                            ) : (
                                projectList.map((d) => (
                                    <motion.tr 
                                        key={d.id} 
                                        initial={{ opacity: 0, y: 10 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        transition={{ duration: 0.3 }}
                                        className="hover:bg-indigo-50"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="font-semibold text-gray-900">{d.name}</div>
                                            <div className="text-xs text-indigo-700 italic">{d.project_id}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {d.manager}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(d.status)}`}>
                                                {d.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-center">
                                            <div className={`${d.review_date ? 'text-green-600 font-medium' : 'text-red-500'}`}>Review: {d.review_date || 'PENDING'}</div>
                                            <div className={`${d.verification_date ? 'text-green-600 font-medium' : 'text-red-500'}`}>Verify: {d.verification_date || 'PENDING'}</div>
                                            <div className={`${d.validation_date ? 'text-green-600 font-medium' : 'text-red-500'}`}>Validate: {d.validation_date || 'PENDING'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center font-semibold">
                                            {d.target_completion_date || 'N/A'}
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
                    <Settings size={16} className="inline mr-2 text-indigo-600"/> 
                    Design and Development is the process of transforming requirements (inputs) into functional specifications (outputs).
                </div>
            </CardContent>
        </Card>
    );
};


// --- Main Page Component ---
const DesignDevelopmentLogPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Design & Development Log (HLS 8.3)">
             <div className="text-center p-20 text-lg text-purple-700 font-semibold">
                ✨ Verifying Authority to Access Design Archive...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Design & Development Log (HLS 8.3)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Design Log is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Design & Development Log (HLS 8.3)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-indigo-900 flex items-center justify-center gap-3">
                        <Code size={32} /> Design & Development Log
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        Controlling the creation of new offerings—from inputs to final validation.
                    </p>
                </header>

                <ProjectForm userId={userId} />
                <ProjectTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default DesignDevelopmentLogPage;