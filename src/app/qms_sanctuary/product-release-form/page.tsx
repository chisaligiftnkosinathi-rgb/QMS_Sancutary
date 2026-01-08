'use client';

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { 
    CheckCircle, Plus, Trash2, Tag, BookOpen, CheckSquare, UserCheck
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
 * ✅ Product Release Record Model (HLS 8.6)
 */
interface ReleaseRecord {
    id: string; // Firestore document ID
    batch_id: string; // Lot/Batch/Service ID
    release_date: string; // Date of final authorization
    criteria_ref: string; // Reference to the acceptance criteria document (e.g., SPEC-001)
    conformance_status: 'Conform' | 'Nonconform-Waiver' | 'Nonconform-Scrap';
    authorized_by: string; // Name/Title of the person authorizing release
    verification_summary: string; // Summary of inspection/test results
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


// --- Release Form Component ---
const ReleaseForm: React.FC<{ userId: string }> = ({ userId, user }) => {
    const [batchId, setBatchId] = useState('');
    const [releaseDate, setReleaseDate] = useState('');
    const [criteriaRef, setCriteriaRef] = useState('');
    const [conformanceStatus, setConformanceStatus] = useState<ReleaseRecord['conformance_status']>('Conform');
    const [authorizedBy, setAuthorizedBy] = useState('');
    const [verificationSummary, setVerificationSummary] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const releaseCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/product_releases`);

    // Set defaults on load
    useEffect(() => {
        setReleaseDate(new Date().toISOString().substring(0, 10)); // Today's date
    }, []);

    const resetForm = () => {
        setBatchId('');
        setReleaseDate(new Date().toISOString().substring(0, 10));
        setCriteriaRef('');
        setConformanceStatus('Conform');
        setAuthorizedBy('');
        setVerificationSummary('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!batchId || !releaseDate || !criteriaRef || !authorizedBy || !userId) {
            setMessage('Batch ID, Date, Criteria Ref, and Authorization are required.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(releaseCollectionRef, {
                batch_id: batchId.toUpperCase(),
                release_date: releaseDate,
                criteria_ref: criteriaRef,
                conformance_status: conformanceStatus,
                authorized_by: authorizedBy,
                verification_summary: verificationSummary,
                created_at: Date.now(),
            } as Omit<ReleaseRecord, 'id'>);
            setMessage(`✅ Product/Service "${batchId.toUpperCase()}" officially released.`);
            resetForm();
        } catch (error) {
            console.error("Error adding release record:", error);
            setMessage('Error recording release. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-cyan-500">
            <CardContent>
                <h3 className="text-2xl font-bold text-cyan-800 mb-4 flex items-center gap-2">
                    <Plus size={24} /> Authorize Final Product Release (HLS 8.6)
                </h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Primary Details */}
                    <input
                        type="text"
                        placeholder="Lot/Batch/Service ID"
                        value={batchId}
                        onChange={(e) => setBatchId(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-cyan-500 focus:border-cyan-500 transition"
                    />
                    <div className="flex flex-col space-y-1">
                        <label className="text-xs font-medium text-gray-600">Release Date</label>
                        <input type="date" value={releaseDate} onChange={(e) => setReleaseDate(e.target.value)} required className="p-3 border rounded-lg focus:ring-cyan-500 focus:border-cyan-500 transition" />
                    </div>
                    <input
                        type="text"
                        placeholder="Acceptance Criteria Ref (e.g., SPEC-001)"
                        value={criteriaRef}
                        onChange={(e) => setCriteriaRef(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-cyan-500 focus:border-cyan-500 transition"
                    />
                     <select
                        value={conformanceStatus}
                        onChange={(e) => setConformanceStatus(e.target.value as ReleaseRecord['conformance_status'])}
                        className="p-3 border rounded-lg focus:ring-cyan-500 focus:border-cyan-500 transition appearance-none bg-white"
                    >
                        <option value="Conform">1. Conform (Meets all criteria)</option>
                        <option value="Nonconform-Waiver">2. Nonconform (Released via Waiver)</option>
                        <option value="Nonconform-Scrap">3. Nonconform (Scrapped/Destroyed)</option>
                    </select>
                    
                    <textarea
                        placeholder="Verification Summary (E.g., All required tests passed / Test X failed but waiver granted)"
                        value={verificationSummary}
                        onChange={(e) => setVerificationSummary(e.target.value)}
                        rows={2}
                        className="md:col-span-3 p-3 border rounded-lg focus:ring-cyan-500 focus:border-cyan-500 transition"
                    />

                    <input
                        type="text"
                        placeholder="Authorized By (Name and Title)"
                        value={authorizedBy}
                        onChange={(e) => setAuthorizedBy(e.target.value)}
                        required
                        className="p-3 border rounded-lg focus:ring-cyan-500 focus:border-cyan-500 transition"
                    />

                    <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        className="md:col-span-4 bg-cyan-600 text-white font-bold p-3 rounded-lg hover:bg-cyan-700 transition disabled:bg-cyan-400 shadow-md mt-4"
                        whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    >
                        {isSubmitting ? 'Recording Release...' : 'Finalize Product/Service Release'}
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

// --- Release List/Table Component ---
const ReleaseTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [releaseList, setReleaseList] = useState<ReleaseRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const releaseCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/product_releases`);

    useEffect(() => {
        if (!userId) return;

        const releaseQuery = query(releaseCollectionRef);

        console.log("Listening to Product Release Log...");

        const unsubscribe = onSnapshot(releaseQuery, (snapshot) => {
            const list: ReleaseRecord[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<ReleaseRecord, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            // Sort by creation time, descending (newest first)
            list.sort((a, b) => b.created_at - a.created_at); 
            
            setReleaseList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to Release Log:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    const getStatusColor = (status: ReleaseRecord['conformance_status']) => {
        switch (status) {
            case 'Conform': return 'bg-green-100 text-green-800 border-green-400';
            case 'Nonconform-Waiver': return 'bg-yellow-100 text-yellow-800 border-yellow-400';
            case 'Nonconform-Scrap': return 'bg-red-100 text-red-800 border-red-400';
            default: return 'bg-gray-100 text-gray-600 border-gray-400';
        }
    };


    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this release record? This action cannot be undone.")) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/product_releases/${id}`);
            await deleteDoc(docRef);
            console.log("Release record deleted:", id);
        } catch (error) {
            console.error("Error deleting release record:", error);
        }
    };
    

    if (isLoading) {
        return <div className="text-center p-10 text-lg text-cyan-700">Checking Final Release Records...</div>;
    }

    return (
        <Card>
            <CardContent className="p-0">
                <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                    <CheckSquare size={24} /> Released Products & Services ({releaseList.length} Records)
                </h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4">Batch/Service ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Verification Summary</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Criteria Ref</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Authorization</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Conformance</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {releaseList.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500 italic">
                                        No products or services have been formally released yet.
                                    </td>
                                </tr>
                            ) : (
                                releaseList.map((d) => (
                                    <motion.tr 
                                        key={d.id} 
                                        initial={{ opacity: 0, y: 10 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        transition={{ duration: 0.3 }}
                                        className="hover:bg-cyan-50"
                                    >
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            <div className="font-bold text-gray-900">{d.batch_id}</div>
                                            <div className="text-xs text-cyan-700 italic">Released: {d.release_date}</div>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-500 max-w-xs overflow-hidden" title={d.verification_summary}>
                                            {d.verification_summary || 'No summary provided.'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            {d.criteria_ref}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-xs">
                                            {d.authorized_by}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(d.conformance_status)}`}>
                                                {d.conformance_status.replace('-', ' ')}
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
                    <UserCheck size={16} className="inline mr-2 text-cyan-600"/> 
                    Final release is the documented evidence of product/service conformity to acceptance criteria.
                </div>
            </CardContent>
        </Card>
    );
};


// --- Main Page Component ---
const ProductReleasePage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady, user } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Product Release Form (HLS 8.6)">
             <div className="text-center p-20 text-lg text-purple-700 font-semibold">
                ✅ Verifying Authority for Final Sign-Off...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Product Release Form (HLS 8.6)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Product Release Form is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Product Release Form (HLS 8.6)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-cyan-900 flex items-center justify-center gap-3">
                        <CheckCircle size={32} /> Final Product Release Authorization
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        Documenting the verification and sign-off for delivery of conforming outputs (HLS 8.6).
                    </p>
                </header>

                <ReleaseForm userId={userId} user={user} />
                <ReleaseTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default ProductReleasePage;