import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    FileText, Plus, Trash2, Edit, Save, Upload, CheckCircle, XCircle, Info, Calendar, GitBranch, Search, Link
} from 'lucide-react';

// --- FIREBASE IMPORTS AND GLOBAL CONFIG SETUP ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, User } from 'firebase/auth';
import { 
    getFirestore, onSnapshot, setLogLevel, collection, addDoc, deleteDoc, doc, setDoc, query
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
 * ✨ Document Record Model (HLS 7.5)
 */
interface DocumentRecord {
    id: string; // Firestore document ID
    doc_id: string; // Internal Doc ID (e.g., QMS-001)
    title: string;
    revision: string; // e.g., 1.0, A
    release_date: string; // YYYY-MM-DD
    status: 'Draft' | 'Released' | 'Obsolete';
    location: string; // Link or path where the document is stored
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

// --- Document Registration Form ---
const DocumentForm: React.FC<{ userId: string }> = ({ userId, onAddSuccess }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [title, setTitle] = useState('');
    const [docId, setDocId] = useState('');
    const [revision, setRevision] = useState('1.0');
    const [releaseDate, setReleaseDate] = useState(new Date().toISOString().substring(0, 10));
    const [status, setStatus] = useState<DocumentRecord['status']>('Draft');
    const [location, setLocation] = useState('QMS Sanctuary');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const docCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/document_register`);

    const resetForm = useCallback(() => {
        setTitle('');
        setDocId('');
        setRevision('1.0');
        setReleaseDate(new Date().toISOString().substring(0, 10));
        setStatus('Draft');
        setLocation('QMS Sanctuary');
        setMessage('');
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !docId || !revision) {
            setMessage('Title, Document ID, and Revision are mandatory.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(docCollectionRef, {
                doc_id: docId.toUpperCase().trim(),
                title: title.trim(),
                revision: revision.trim(),
                release_date: releaseDate,
                status,
                location: location.trim(),
                created_at: Date.now(),
            } as Omit<DocumentRecord, 'id'>);
            
            setMessage(`✔️ Document ${docId.toUpperCase()} added successfully!`);
            resetForm();
            setTimeout(() => setIsAdding(false), 1000);
        } catch (error) {
            console.error("Error logging document:", error);
            setMessage('Error logging document. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-indigo-600">
            <CardContent>
                <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-bold text-indigo-800 flex items-center gap-2">
                        <Upload size={24} /> Register New Controlled Document (HLS 7.5)
                    </h3>
                    <motion.button
                        onClick={() => setIsAdding(!isAdding)}
                        className="bg-indigo-500 text-white font-bold p-2 rounded-full hover:bg-indigo-600 transition shadow-md"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        {isAdding ? <XCircle size={20} /> : <Plus size={20} />}
                    </motion.button>
                </div>
                
                <AnimatePresence>
                {isAdding && (
                    <motion.form 
                        onSubmit={handleSubmit} 
                        className="grid grid-cols-1 md:grid-cols-6 gap-4 mt-6 p-4 border rounded-lg bg-indigo-50"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {/* Title and ID */}
                        <input
                            type="text"
                            placeholder="Document Title (e.g., Competence Matrix)"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            className="md:col-span-3 p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                        />
                        <input
                            type="text"
                            placeholder="Document ID (e.g., QMS-001)"
                            value={docId}
                            onChange={(e) => setDocId(e.target.value)}
                            required
                            className="md:col-span-1 p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                        />
                        
                        {/* Revision and Date */}
                         <div className="flex flex-col space-y-1">
                            <label className="text-xs font-medium text-gray-600">Revision</label>
                            <input
                                type="text"
                                placeholder="Rev (e.g., 1.0 or A)"
                                value={revision}
                                onChange={(e) => setRevision(e.target.value)}
                                required
                                className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                            />
                        </div>
                        <div className="flex flex-col space-y-1">
                            <label className="text-xs font-medium text-gray-600">Release Date</label>
                            <input
                                type="date"
                                value={releaseDate}
                                onChange={(e) => setReleaseDate(e.target.value)}
                                required
                                className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                            />
                        </div>

                        {/* Status and Location */}
                        <div className="flex flex-col space-y-1 md:col-span-2">
                            <label className="text-xs font-medium text-gray-600">Status</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as DocumentRecord['status'])}
                                className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition appearance-none bg-white"
                            >
                                <option value="Draft">Draft</option>
                                <option value="Released">Released (Controlled)</option>
                                <option value="Obsolete">Obsolete</option>
                            </select>
                        </div>
                        <div className="flex flex-col space-y-1 md:col-span-3">
                            <label className="text-xs font-medium text-gray-600">Location/Link</label>
                            <input
                                type="text"
                                placeholder="Shared drive link or file path"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                            />
                        </div>

                        <motion.button
                            type="submit"
                            disabled={isSubmitting}
                            className="md:col-span-1 bg-indigo-600 text-white font-bold p-3 rounded-lg hover:bg-indigo-700 transition disabled:bg-indigo-400 shadow-md mt-auto h-full"
                            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                        >
                            {isSubmitting ? 'Registering...' : 'Register Document'}
                        </motion.button>
                        
                        {message && (
                            <p className="md:col-span-6 mt-2 text-center font-semibold text-indigo-600">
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

// --- Document Table Component ---
const DocumentTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [docList, setDocList] = useState<DocumentRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const docCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/document_register`);
    
    useEffect(() => {
        if (!userId) return;

        const docQuery = query(docCollectionRef);

        console.log("Listening to Document Register...");

        const unsubscribe = onSnapshot(docQuery, (snapshot) => {
            const list: DocumentRecord[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<DocumentRecord, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            // Sort by doc_id ascending by default
            list.sort((a, b) => a.doc_id.localeCompare(b.doc_id));
            setDocList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to Document Register:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    const handleDelete = async (id: string, docId: string) => {
        if (!window.confirm(`Are you sure you want to delete the record for Document ID: ${docId}? This action cannot be undone.`)) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/document_register/${id}`);
            await deleteDoc(docRef);
            console.log("Document record deleted:", id);
        } catch (error) {
            console.error("Error deleting record:", error);
        }
    };

    const getStatusColor = (status: DocumentRecord['status']) => {
        switch (status) {
            case 'Obsolete': return 'bg-red-100 text-red-800';
            case 'Draft': return 'bg-yellow-100 text-yellow-800';
            case 'Released': return 'bg-green-100 text-green-800';
        }
    };

    const filteredList = useMemo(() => {
        const lowerSearchTerm = searchTerm.toLowerCase();
        if (!lowerSearchTerm) return docList;

        return docList.filter(doc => 
            doc.doc_id.toLowerCase().includes(lowerSearchTerm) || 
            doc.title.toLowerCase().includes(lowerSearchTerm) || 
            doc.location.toLowerCase().includes(lowerSearchTerm)
        );
    }, [docList, searchTerm]);

    if (isLoading) {
        return <div className="text-center p-10 text-lg text-indigo-700">Loading Document Register...</div>;
    }

    return (
        <Card>
            <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 border-b">
                    <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-4 sm:mb-0">
                        <FileText size={24} /> Controlled Document Register ({docList.length} Items)
                    </h3>
                    <div className="relative w-full sm:w-64">
                        <input
                            type="text"
                            placeholder="Search by ID or Title..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full p-2 pl-10 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                        />
                        <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    </div>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">
                                    ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-3/12">
                                    Document Title
                                </th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">
                                    Rev
                                </th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-2/12">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-2/12">
                                    Release Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-2/12">
                                    Location / Link
                                </th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredList.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500 italic">
                                        No documents match your search.
                                    </td>
                                </tr>
                            ) : (
                                filteredList.map((record) => (
                                    <motion.tr 
                                        key={record.id} 
                                        initial={{ opacity: 0, y: 10 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        transition={{ duration: 0.3 }}
                                        className="hover:bg-indigo-50"
                                    >
                                        <td className="px-6 py-4 text-sm font-semibold text-indigo-700">
                                            {record.doc_id}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                                            {record.title}
                                        </td>
                                        <td className="px-6 py-4 text-center text-sm font-mono text-gray-600">
                                            {record.revision}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(record.status)}`}>
                                                {record.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center text-sm text-gray-600">
                                            {record.release_date}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600 truncate max-w-xs">
                                            <a href={record.location.startsWith('http') ? record.location : '#'} 
                                               target="_blank" 
                                               rel="noopener noreferrer"
                                               className="text-blue-500 hover:underline flex items-center gap-1"
                                               title={record.location}
                                            >
                                                <Link size={14} /> 
                                                <span className="truncate">{record.location}</span>
                                            </a>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium space-x-2">
                                            <button 
                                                onClick={() => handleDelete(record.id, record.doc_id)}
                                                className="text-gray-400 hover:text-red-600 p-1 rounded-full hover:bg-gray-50 transition"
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
                    <Info size={16} className="inline mr-2 text-indigo-600"/> 
                    HLS 7.5 requires appropriate control of documented information to ensure its suitability and availability. This includes revision, review, and retention.
                </div>
            </CardContent>
        </Card>
    );
};


// --- Main Page Component ---
const DocumentControlPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Document Control Register (HLS 7.5)">
             <div className="text-center p-20 text-lg text-indigo-700 font-semibold">
                ✨ Accessing Document Control System...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Document Control Register (HLS 7.5)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Document Register is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Document Control Register (HLS 7.5)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-indigo-900 flex items-center justify-center gap-3">
                        <FileText size={32} /> Document Control Register
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        Master list for all controlled documents, revisions, and status (ISO 9001:2015 Clause 7.5).
                    </p>
                </header>

                <DocumentForm userId={userId} />
                <DocumentTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default DocumentControlPage;