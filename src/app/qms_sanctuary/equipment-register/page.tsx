'use client';

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { 
    FileText, Plus, Trash2, Calendar, CheckCircle, UploadCloud, FileType, Code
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
 * 📄 Documented Information Model (HLS 7.5)
 */
interface DocumentRecord {
    id: string; // Firestore document ID
    doc_id: string; // Internal unique document ID (e.g., QMS-PRO-001)
    title: string;
    revision: string; // e.g., '1.0', 'A'
    type: 'Procedure' | 'Policy' | 'Work Instruction' | 'External Standard' | 'Manual';
    status: 'Active' | 'Obsolete' | 'Draft';
    review_due: string; // ISO Date string for next mandatory review
    notes: string;
    created_at: number; // Timestamp for sorting
}

// Helper to determine the status based on the review due date
const getReviewStatus = (reviewDue: string): 'Valid' | 'Review Soon' | 'Overdue' => {
    const today = new Date();
    const review = new Date(reviewDue);
    const differenceInDays = (review.getTime() - today.getTime()) / (1000 * 3600 * 24);

    if (!reviewDue) return 'Valid'; // No date set, assume perpetual for now
    if (differenceInDays < 0) return 'Overdue';
    if (differenceInDays <= 90) return 'Review Soon'; // Within 90 days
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


// --- Document Form Component ---
const DocumentForm: React.FC<{ userId: string }> = ({ userId }) => {
    const [docId, setDocId] = useState('');
    const [title, setTitle] = useState('');
    const [revision, setRevision] = useState('1.0');
    const [docType, setDocType] = useState<DocumentRecord['type']>('Procedure');
    const [docStatus, setDocStatus] = useState<DocumentRecord['status']>('Active');
    const [reviewDue, setReviewDue] = useState('');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const documentCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/documents`);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!docId || !title || !revision || !userId) {
            setMessage('Document ID, Title, and Revision are required.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(documentCollectionRef, {
                doc_id: docId.toUpperCase(),
                title,
                revision,
                type: docType,
                status: docStatus,
                review_due: reviewDue,
                notes,
                created_at: Date.now(),
            });
            setMessage(`🕊️ Document record for "${docId}" sealed (Rev. ${revision}).`);
            setDocId('');
            setTitle('');
            setNotes('');
            setReviewDue('');
            setRevision('1.0');
        } catch (error) {
            console.error("Error adding document record:", error);
            setMessage('Error sealing document record. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-teal-500">
            <CardContent>
                <h3 className="text-2xl font-bold text-teal-800 mb-4 flex items-center gap-2">
                    <Plus size={24} /> Consecrate New Document (HLS 7.5)
                </h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input
                        type="text"
                        placeholder="Document ID (e.g., QMS-PRO-001)"
                        value={docId}
                        onChange={(e) => setDocId(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-teal-500 focus:border-teal-500 transition"
                    />
                    <input
                        type="text"
                        placeholder="Revision (e.g., 1.0 or A)"
                        value={revision}
                        onChange={(e) => setRevision(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-teal-500 focus:border-teal-500 transition"
                    />
                    <select
                        value={docType}
                        onChange={(e) => setDocType(e.target.value as DocumentRecord['type'])}
                        className="p-3 border rounded-lg focus:ring-teal-500 focus:border-teal-500 transition appearance-none bg-white"
                    >
                        <option value="Procedure">Procedure</option>
                        <option value="Policy">Policy</option>
                        <option value="Work Instruction">Work Instruction</option>
                        <option value="External Standard">External Standard (e.g., ISO 9001)</option>
                        <option value="Manual">Manual</option>
                    </select>
                    <select
                        value={docStatus}
                        onChange={(e) => setDocStatus(e.target.value as DocumentRecord['status'])}
                        className="p-3 border rounded-lg focus:ring-teal-500 focus:border-teal-500 transition appearance-none bg-white"
                    >
                        <option value="Active">Active</option>
                        <option value="Draft">Draft</option>
                        <option value="Obsolete">Obsolete</option>
                    </select>

                    <input
                        type="text"
                        placeholder="Document Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-teal-500 focus:border-teal-500 transition md:col-span-3"
                    />
                    
                    <div className="flex flex-col space-y-1">
                        <label className="text-xs font-medium text-gray-600">Next Review Due:</label>
                        <div className="flex items-center space-x-2 p-1 border rounded-lg bg-white">
                            <Calendar size={20} className="text-gray-400 ml-2" />
                            <input
                                type="date"
                                value={reviewDue}
                                onChange={(e) => setReviewDue(e.target.value)}
                                className="w-full p-2 border-none rounded-lg focus:outline-none"
                            />
                        </div>
                    </div>
                    
                    <textarea
                        placeholder="Notes (e.g., location, associated processes, summary of changes)"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={3}
                        className="md:col-span-4 p-3 border rounded-lg focus:ring-teal-500 focus:border-teal-500 transition"
                    />
                    <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        className="md:col-span-4 bg-teal-600 text-white font-bold p-3 rounded-lg hover:bg-teal-700 transition disabled:bg-teal-400 shadow-md"
                        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    >
                        {isSubmitting ? 'Sealing Document...' : 'Register Documented Information'}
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

// --- Document List/Table Component ---
const DocumentTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [documentList, setDocumentList] = useState<DocumentRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const documentCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/documents`);

    useEffect(() => {
        if (!userId) return;

        const documentQuery = query(documentCollectionRef);

        console.log("Listening to Document Register...");

        const unsubscribe = onSnapshot(documentQuery, (snapshot) => {
            const list: DocumentRecord[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<DocumentRecord, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            // Sort by creation time, descending (newest first)
            list.sort((a, b) => b.created_at - a.created_at); 
            
            setDocumentList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to Document Register:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    // Process list to include status for display/sorting
    const displayList = useMemo(() => {
        return documentList.map(item => ({
            ...item,
            review_status: getReviewStatus(item.review_due)
        }));
    }, [documentList]);


    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this document record? This action cannot be undone.")) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/documents/${id}`);
            await deleteDoc(docRef);
            console.log("Document record deleted:", id);
        } catch (error) {
            console.error("Error deleting document record:", error);
        }
    };
    
    const getReviewColor = (status: 'Valid' | 'Review Soon' | 'Overdue') => {
        switch (status) {
            case 'Valid': return 'bg-green-100 text-green-800 border-green-400';
            case 'Review Soon': return 'bg-yellow-100 text-yellow-800 border-yellow-400';
            case 'Overdue': return 'bg-red-100 text-red-800 border-red-400';
            default: return 'bg-gray-100 text-gray-600 border-gray-400';
        }
    };
    
    const getDocStatusColor = (status: DocumentRecord['status']) => {
        switch (status) {
            case 'Active': return 'bg-blue-100 text-blue-800';
            case 'Draft': return 'bg-orange-100 text-orange-800';
            case 'Obsolete': return 'bg-gray-200 text-gray-600';
            default: return 'bg-gray-100 text-gray-800';
        }
    };


    if (isLoading) {
        return <div className="text-center p-10 text-lg text-teal-700">Retrieving the Sacred Scrolls...</div>;
    }

    return (
        <Card>
            <CardContent className="p-0">
                <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                    <FileText size={24} /> Documented Information Roster ({documentList.length} Records)
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doc ID/Title</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type/Rev</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Review Due</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Review Comp.</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {displayList.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 italic">
                                        No documented information consecrated yet.
                                    </td>
                                </tr>
                            ) : (
                                displayList.map((d) => (
                                    <motion.tr 
                                        key={d.id} 
                                        initial={{ opacity: 0, y: 10 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        transition={{ duration: 0.3 }}
                                        className="hover:bg-teal-50"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="font-semibold text-gray-900">{d.title}</div>
                                            <div className="text-xs text-teal-700 italic">{d.doc_id}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="font-medium">{d.type}</div>
                                            <div className="text-xs text-gray-400">Rev: {d.revision}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getDocStatusColor(d.status)}`}>
                                                {d.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center font-semibold">
                                            {d.review_due || 'N/A (No Due Date)'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full border ${getReviewColor(d.review_status)}`}>
                                                {d.review_status}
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
                    <FileText size={16} className="inline mr-2 text-teal-600"/> 
                    Control of Documented Information (HLS 7.5) is critical for system operation.
                </div>
            </CardContent>
        </Card>
    );
};


// --- Main Page Component ---
const DocumentRegisterPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Document Register (HLS 7.5)">
             <div className="text-center p-20 text-lg text-purple-700 font-semibold">
                🕊️ Verifying Authority to Access Document Archive...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Document Register (HLS 7.5)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Document Register is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Document Register (HLS 7.5)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-teal-900 flex items-center justify-center gap-3">
                        <FileText size={32} /> Documented Information Register
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        The definitive source of truth, managing procedures, policies, and external standards.
                    </p>
                </header>

                <DocumentForm userId={userId} />
                <DocumentTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default DocumentRegisterPage;