'use client';

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Users, Plus, Trash2, Edit, Save, CheckCircle, Clock, Award, Briefcase, ChevronDown, ChevronUp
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
 * ✨ Personnel Competence Model (HLS 7.2)
 */
interface TrainingEntry {
    date: string; // YYYY-MM-DD
    topic: string;
    method: 'Internal Course' | 'External Certification' | 'OJT' | 'Awareness Briefing';
}

interface PersonnelRecord {
    id: string; // Firestore document ID
    name: string;
    role: string;
    required_competencies: string; // Comma-separated list of required skills/training
    competency_status: 'Deficient' | 'In Progress' | 'Competent';
    training_log: TrainingEntry[];
    last_review: string; // Date of last formal competence review (YYYY-MM-DD)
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


// --- Personnel Registration Form ---
const PersonnelForm: React.FC<{ userId: string }> = ({ userId }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [name, setName] = useState('');
    const [role, setRole] = useState('');
    const [competencies, setCompetencies] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const personnelCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/personnel_competence`);

    const resetForm = useCallback(() => {
        setName('');
        setRole('');
        setCompetencies('');
        setMessage('');
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !role || !competencies) {
            setMessage('Name, Role, and Required Competencies are mandatory.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(personnelCollectionRef, {
                name,
                role,
                required_competencies: competencies,
                competency_status: 'Deficient', // Default to deficient until training logged
                training_log: [],
                last_review: new Date().toISOString().substring(0, 10),
                created_at: Date.now(),
            } as Omit<PersonnelRecord, 'id'>);
            
            setMessage(`👤 ${name} added successfully! Initial status: Deficient.`);
            setIsAdding(false);
            resetForm();
        } catch (error) {
            console.error("Error logging personnel:", error);
            setMessage('Error logging personnel. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-indigo-600">
            <CardContent>
                <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-bold text-indigo-800 flex items-center gap-2">
                        <Briefcase size={24} /> Register New Personnel (HLS 7.2)
                    </h3>
                    <motion.button
                        onClick={() => setIsAdding(!isAdding)}
                        className="bg-indigo-500 text-white font-bold p-2 rounded-full hover:bg-indigo-600 transition shadow-md"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        {isAdding ? <CheckCircle size={20} /> : <Plus size={20} />}
                    </motion.button>
                </div>
                
                <AnimatePresence>
                {isAdding && (
                    <motion.form 
                        onSubmit={handleSubmit} 
                        className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 p-4 border rounded-lg bg-indigo-50"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <input
                            type="text"
                            placeholder="Full Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className="md:col-span-2 p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                        />
                        <input
                            type="text"
                            placeholder="Role / Job Title"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            required
                            className="md:col-span-2 p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                        />
                        
                        <textarea
                            placeholder="Required Competencies (e.g., ISO 9001, Internal Auditor, Forklift Certified) - separated by commas"
                            value={competencies}
                            onChange={(e) => setCompetencies(e.target.value)}
                            rows={2}
                            required
                            className="md:col-span-4 p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                        />

                        <motion.button
                            type="submit"
                            disabled={isSubmitting}
                            className="md:col-span-4 bg-indigo-600 text-white font-bold p-3 rounded-lg hover:bg-indigo-700 transition disabled:bg-indigo-400 shadow-md mt-2"
                            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                        >
                            {isSubmitting ? 'Registering...' : 'Register Personnel and Competencies'}
                        </motion.button>
                        {message && (
                            <p className="md:col-span-4 mt-2 text-center font-semibold text-indigo-600">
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


// --- Detail Modal Component ---
const CompetenceDetailModal: React.FC<{ record: PersonnelRecord, onClose: () => void, userId: string }> = ({ record, onClose, userId }) => {
    const [currentRecord, setCurrentRecord] = useState<PersonnelRecord>(record);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');
    
    // Training Log State
    const [newTrainingTopic, setNewTrainingTopic] = useState('');
    const [newTrainingDate, setNewTrainingDate] = useState(new Date().toISOString().substring(0, 10));
    const [newTrainingMethod, setNewTrainingMethod] = useState<TrainingEntry['method']>('Internal Course');
    
    const handleUpdate = (field: keyof PersonnelRecord, value: any) => {
        setCurrentRecord(prev => ({ ...prev, [field]: value }));
    };
    
    const handleAddTraining = () => {
        if (!newTrainingTopic) {
            setMessage('Training topic is required.');
            return;
        }
        const newEntry: TrainingEntry = {
            date: newTrainingDate,
            topic: newTrainingTopic,
            method: newTrainingMethod,
        };
        setCurrentRecord(prev => ({
            ...prev,
            training_log: [newEntry, ...prev.training_log], // Add to the top
            competency_status: prev.competency_status === 'Deficient' ? 'In Progress' : prev.competency_status // Update status if deficient
        }));
        setNewTrainingTopic('');
        setMessage('Training added locally. Click "Save Record" to finalize.');
    };

    const handleRemoveTraining = (indexToRemove: number) => {
        setCurrentRecord(prev => ({
            ...prev,
            training_log: prev.training_log.filter((_, index) => index !== indexToRemove)
        }));
        setMessage('Training removed locally. Click "Save Record" to finalize.');
    };


    const handleSave = async () => {
        setIsSaving(true);
        setMessage('');

        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/personnel_competence/${currentRecord.id}`);
            
            // Prepare data for Firestore: exclude the 'id' field
            const { id, created_at, ...dataToSave } = currentRecord;

            await setDoc(docRef, { ...dataToSave, created_at });
            setMessage('Personnel competence record updated successfully!');
            setTimeout(onClose, 1500); 
        } catch (error) {
            console.error("Error saving record:", error);
            setMessage('Error saving record. Check console.');
        } finally {
            setIsSaving(false);
        }
    };
    
    const getStatusColor = (status: PersonnelRecord['competency_status']) => {
        switch (status) {
            case 'Deficient': return 'bg-red-100 text-red-800 border-red-300';
            case 'In Progress': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            case 'Competent': return 'bg-green-100 text-green-800 border-green-300';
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
                className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative"
                initial={{ y: 50, scale: 0.9 }}
                animate={{ y: 0, scale: 1 }}
                exit={{ y: 50, scale: 0.9 }}
            >
                <div className="sticky top-0 p-6 border-b bg-indigo-50 flex justify-between items-center z-10">
                    <h2 className="text-3xl font-bold text-indigo-800 flex items-center gap-2">
                        <Users size={28} /> {currentRecord.name}
                    </h2>
                    <motion.button 
                        onClick={onClose}
                        className="p-2 rounded-full bg-indigo-500 text-white hover:bg-indigo-600 transition"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <Plus size={20} className="rotate-45" />
                    </motion.button>
                </div>
                
                <CardContent className="space-y-6">
                    {/* Header Details */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b">
                        <div className="font-semibold text-gray-700">Role: <span className="font-normal text-gray-900 block mt-1">{currentRecord.role}</span></div>
                        <div className="font-semibold text-gray-700">Last Review: <span className="font-normal text-gray-900 block mt-1">{currentRecord.last_review}</span></div>
                        <div className="font-semibold text-gray-700">Created: <span className="font-normal text-gray-900 block mt-1">{new Date(currentRecord.created_at).toLocaleDateString()}</span></div>
                        <div className={`p-2 rounded-lg text-center font-bold text-sm ${getStatusColor(currentRecord.competency_status)}`}>
                            {currentRecord.competency_status}
                        </div>
                    </div>
                    
                    {/* Competency Update Section */}
                    <div className="border p-4 rounded-lg bg-gray-50 space-y-3">
                        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Award size={20} /> Competency Requirements</h3>
                        <p className="text-sm italic text-gray-600">These are the skills/training required for the **{currentRecord.role}** role.</p>
                        <textarea
                            value={currentRecord.required_competencies}
                            onChange={(e) => handleUpdate('required_competencies', e.target.value)}
                            rows={2}
                            className="w-full p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                        />
                        
                        <div className="grid grid-cols-2 gap-4 pt-2">
                            <div className="flex flex-col space-y-1">
                                <label className="text-sm font-medium text-gray-600">Competency Status</label>
                                <select 
                                    value={currentRecord.competency_status} 
                                    onChange={(e) => handleUpdate('competency_status', e.target.value as PersonnelRecord['competency_status'])}
                                    className={`p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition appearance-none bg-white ${getStatusColor(currentRecord.competency_status)}`}
                                >
                                    <option value="Deficient">Deficient</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Competent">Competent</option>
                                </select>
                            </div>
                            <div className="flex flex-col space-y-1">
                                <label className="text-sm font-medium text-gray-600">Last Formal Review Date</label>
                                <input 
                                    type="date"
                                    value={currentRecord.last_review} 
                                    onChange={(e) => handleUpdate('last_review', e.target.value)}
                                    className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Training Log Section */}
                    <div className="border p-4 rounded-lg bg-blue-50 space-y-4">
                        <h3 className="text-xl font-bold text-blue-800 flex items-center gap-2"><Clock size={20} /> Training Log (Evidence)</h3>
                        
                        {/* Add Training Form */}
                        <div className="p-4 border border-blue-200 rounded-lg bg-white grid grid-cols-4 gap-3">
                            <input
                                type="date"
                                value={newTrainingDate}
                                onChange={(e) => setNewTrainingDate(e.target.value)}
                                className="p-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Training Topic (e.g., QMS 2025 Induction)"
                                value={newTrainingTopic}
                                onChange={(e) => setNewTrainingTopic(e.target.value)}
                                className="col-span-2 p-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
                                required
                            />
                            <select
                                value={newTrainingMethod}
                                onChange={(e) => setNewTrainingMethod(e.target.value as TrainingEntry['method'])}
                                className="p-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500 transition appearance-none bg-white text-sm"
                            >
                                <option value="Internal Course">Internal Course</option>
                                <option value="External Certification">External Certification</option>
                                <option value="OJT">On-the-Job Training (OJT)</option>
                                <option value="Awareness Briefing">Awareness Briefing</option>
                            </select>
                             <motion.button
                                type="button"
                                onClick={handleAddTraining}
                                className="col-span-4 bg-blue-600 text-white font-bold p-2 rounded-lg hover:bg-blue-700 transition shadow-sm text-sm"
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                            >
                                Add Training Event
                            </motion.button>
                        </div>
                        
                        {/* Training List */}
                        <div className="max-h-60 overflow-y-auto space-y-2">
                            {currentRecord.training_log.length > 0 ? (
                                currentRecord.training_log.map((entry, index) => (
                                    <div key={index} className="flex justify-between items-center p-3 border rounded-lg bg-white shadow-sm hover:bg-blue-50">
                                        <div className="text-sm">
                                            <div className="font-semibold text-gray-800">{entry.topic}</div>
                                            <div className="text-xs text-gray-500 italic">{entry.method} on {entry.date}</div>
                                        </div>
                                        <motion.button
                                            onClick={() => handleRemoveTraining(index)}
                                            className="text-red-500 hover:text-red-700 p-1 rounded-full"
                                            whileHover={{ scale: 1.2 }}
                                            whileTap={{ scale: 0.9 }}
                                        >
                                            <Trash2 size={16} />
                                        </motion.button>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-gray-500 italic p-4">No training records logged yet.</p>
                            )}
                        </div>
                    </div>
                    
                    {/* Save Button & Message */}
                    <div className="border-t pt-4">
                        <motion.button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="w-full bg-indigo-600 text-white font-bold p-3 rounded-lg hover:bg-indigo-700 transition disabled:bg-indigo-400 shadow-md"
                            whileHover={{ scale: isSaving ? 1 : 1.02 }}
                            whileTap={{ scale: isSaving ? 1 : 0.98 }}
                        >
                            <Save size={20} className="inline mr-2" /> {isSaving ? 'Saving Record...' : 'Save Record Updates'}
                        </motion.button>
                        {message && <p className={`mt-4 text-center font-semibold text-indigo-600`}>{message}</p>}
                    </div>
                </CardContent>
            </motion.div>
        </motion.div>
    );
};


// --- Personnel Table Component ---
const PersonnelTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [personnelList, setPersonnelList] = useState<PersonnelRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedRecord, setSelectedRecord] = useState<PersonnelRecord | null>(null);
    const [sortKey, setSortKey] = useState<'name' | 'role' | 'competency_status'>('name');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

    const personnelCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/personnel_competence`);
    
    useEffect(() => {
        if (!userId) return;

        const personnelQuery = query(personnelCollectionRef);

        console.log("Listening to Personnel Competence Log...");

        const unsubscribe = onSnapshot(personnelQuery, (snapshot) => {
            const list: PersonnelRecord[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<PersonnelRecord, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            setPersonnelList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to Personnel Log:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    // Sorting logic
    const sortedList = useMemo(() => {
        return [...personnelList].sort((a, b) => {
            let result = 0;
            if (a[sortKey] < b[sortKey]) result = -1;
            if (a[sortKey] > b[sortKey]) result = 1;
            return sortDirection === 'asc' ? result : -result;
        });
    }, [personnelList, sortKey, sortDirection]);

    const handleSort = (key: 'name' | 'role' | 'competency_status') => {
        if (sortKey === key) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDirection('asc');
        }
    };
    
    const renderSortIcon = (key: string) => {
        if (sortKey !== key) return null;
        return sortDirection === 'asc' ? <ChevronUp size={12} className="inline ml-1" /> : <ChevronDown size={12} className="inline ml-1" />;
    };

    const getStatusColor = (status: PersonnelRecord['competency_status']) => {
        switch (status) {
            case 'Deficient': return 'bg-red-100 text-red-800';
            case 'In Progress': return 'bg-yellow-100 text-yellow-800';
            case 'Competent': return 'bg-green-100 text-green-800';
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!window.confirm(`Are you sure you want to delete the record for ${name}? This action cannot be undone.`)) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/personnel_competence/${id}`);
            await deleteDoc(docRef);
            console.log("Personnel record deleted:", id);
        } catch (error) {
            console.error("Error deleting record:", error);
        }
    };
    

    if (isLoading) {
        return <div className="text-center p-10 text-lg text-indigo-700">Loading Personnel Records...</div>;
    }

    return (
        <>
            <PersonnelForm userId={userId} />

            <Card>
                <CardContent className="p-0">
                    <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                        <Users size={24} /> Personnel Competence Log ({personnelList.length} Records)
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th 
                                        className="cursor-pointer px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4"
                                        onClick={() => handleSort('name')}
                                    >
                                        Name {renderSortIcon('name')}
                                    </th>
                                    <th 
                                        className="cursor-pointer px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4"
                                        onClick={() => handleSort('role')}
                                    >
                                        Role {renderSortIcon('role')}
                                    </th>
                                    <th 
                                        className="cursor-pointer px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        onClick={() => handleSort('competency_status')}
                                    >
                                        Status {renderSortIcon('competency_status')}
                                    </th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Last Review
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {personnelList.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-4 text-center text-gray-500 italic">
                                            No personnel records have been logged yet.
                                        </td>
                                    </tr>
                                ) : (
                                    sortedList.map((record) => (
                                        <motion.tr 
                                            key={record.id} 
                                            initial={{ opacity: 0, y: 10 }} 
                                            animate={{ opacity: 1, y: 0 }} 
                                            transition={{ duration: 0.3 }}
                                            className="hover:bg-indigo-50"
                                        >
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                                                {record.name}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {record.role}
                                                <div className="text-xs italic text-indigo-500 truncate" title={record.required_competencies}>
                                                    Required: {record.required_competencies}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(record.competency_status)}`}>
                                                    {record.competency_status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center text-sm text-gray-500">
                                                {record.last_review}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                <button 
                                                    onClick={() => setSelectedRecord(record)}
                                                    className="text-indigo-600 hover:text-indigo-900 p-1 rounded-full hover:bg-indigo-100 transition"
                                                    title="View / Update Record"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(record.id, record.name)}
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
                        <CheckCircle size={16} className="inline mr-2 text-indigo-600"/> 
                        HLS 7.2 requires maintaining documented information of competence, based on education, training, or experience.
                    </div>
                </CardContent>
                
                <AnimatePresence>
                    {selectedRecord && (
                        <CompetenceDetailModal 
                            record={selectedRecord} 
                            onClose={() => setSelectedRecord(null)}
                            userId={userId}
                        />
                    )}
                </AnimatePresence>
            </Card>
        </>
    );
};


// --- Main Page Component ---
const CompetenceTrainingPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Competence and Training Tracker (HLS 7.2)">
             <div className="text-center p-20 text-lg text-indigo-700 font-semibold">
                ✨ Accessing Competence Records...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Competence and Training Tracker (HLS 7.2)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Personnel Tracker is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Competence and Training Tracker (HLS 7.2)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-indigo-900 flex items-center justify-center gap-3">
                        <Users size={32} /> Competence & Training Log
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        Documented information for personnel competency and awareness (HLS 7.2 & 7.3).
                    </p>
                </header>

                <PersonnelTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default CompetenceTrainingPage;