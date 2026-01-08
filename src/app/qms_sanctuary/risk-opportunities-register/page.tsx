import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    AlertTriangle, Lightbulb, Plus, Trash2, Edit, Save, Hash, CornerDownRight, XCircle, Search, Zap, Clock, TrendingUp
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
 * ✨ Risk & Opportunity Model (HLS 6.1)
 */
interface RiskOpportunityRecord {
    id: string; // Firestore document ID
    area: string; // e.g., Operations, HR, Management
    type: 'Risk' | 'Opportunity';
    description: string;
    consequence: string; // Impact of Risk / Benefit of Opportunity
    likelihood: number; // 1-5
    severity: number; // 1-5
    priority_score: number; // Calculated: Likelihood * Severity
    action_plan: string;
    due_date: string; // YYYY-MM-DD
    status: 'Open' | 'In Progress' | 'Closed';
    created_at: number;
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

const PriorityBadge: React.FC<{ score: number }> = ({ score }) => {
    let colorClass = 'bg-gray-200 text-gray-800';
    if (score >= 15) {
        colorClass = 'bg-red-500 text-white'; // Extreme Risk / High Priority Opportunity
    } else if (score >= 9) {
        colorClass = 'bg-orange-400 text-white'; // High Risk / Medium Priority Opportunity
    } else if (score >= 4) {
        colorClass = 'bg-yellow-300 text-gray-800'; // Moderate
    }

    return (
        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${colorClass}`}>
            {score}
        </span>
    );
};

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

// --- Risk/Opportunity Registration Form ---
const RoForm: React.FC<{ userId: string }> = ({ userId }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [area, setArea] = useState('Operations');
    const [type, setType] = useState<RiskOpportunityRecord['type']>('Risk');
    const [description, setDescription] = useState('');
    const [consequence, setConsequence] = useState('');
    const [likelihood, setLikelihood] = useState(3);
    const [severity, setSeverity] = useState(3);
    const [actionPlan, setActionPlan] = useState('');
    const [dueDate, setDueDate] = useState(new Date().toISOString().substring(0, 10));
    const [status, setStatus] = useState<RiskOpportunityRecord['status']>('Open');
    
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const roCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/risk_opportunity_register`);

    const priorityScore = useMemo(() => likelihood * severity, [likelihood, severity]);

    const resetForm = useCallback(() => {
        setArea('Operations');
        setType('Risk');
        setDescription('');
        setConsequence('');
        setLikelihood(3);
        setSeverity(3);
        setActionPlan('');
        setDueDate(new Date().toISOString().substring(0, 10));
        setStatus('Open');
        setMessage('');
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!description || !actionPlan) {
            setMessage('Description and Action Plan are mandatory.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(roCollectionRef, {
                area,
                type,
                description,
                consequence,
                likelihood,
                severity,
                priority_score: priorityScore,
                action_plan: actionPlan,
                due_date: dueDate,
                status,
                created_at: Date.now(),
            } as Omit<RiskOpportunityRecord, 'id'>);
            
            setMessage(`✔️ ${type} registered successfully (Score: ${priorityScore})!`);
            resetForm();
            setTimeout(() => setIsAdding(false), 1500);
        } catch (error) {
            console.error("Error logging R&O:", error);
            setMessage('Error logging Risk/Opportunity. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const getHeaderIcon = type === 'Risk' ? <AlertTriangle size={24} className="text-red-600"/> : <Lightbulb size={24} className="text-amber-500"/>;
    const headerColor = type === 'Risk' ? 'border-red-600' : 'border-amber-500';

    return (
        <Card className={`mb-8 border-t-4 ${headerColor}`}>
            <CardContent>
                <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        {getHeaderIcon} Register New {type} (HLS 6.1)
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
                        className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-6 p-4 border rounded-lg bg-gray-50"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {/* Type and Area */}
                        <div className="flex flex-col space-y-1 md:col-span-3">
                            <label className="text-xs font-medium text-gray-600">Type</label>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value as RiskOpportunityRecord['type'])}
                                className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition appearance-none bg-white"
                            >
                                <option value="Risk">Risk</option>
                                <option value="Opportunity">Opportunity</option>
                            </select>
                        </div>
                        <div className="flex flex-col space-y-1 md:col-span-3">
                            <label className="text-xs font-medium text-gray-600">Applicable Area</label>
                            <input
                                type="text"
                                placeholder="e.g., Operations, IT, Sales"
                                value={area}
                                onChange={(e) => setArea(e.target.value)}
                                required
                                className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                            />
                        </div>
                        <div className="flex flex-col space-y-1 md:col-span-6">
                            <label className="text-xs font-medium text-gray-600">Description of {type}</label>
                            <input
                                type="text"
                                placeholder={`What is the ${type.toLowerCase()}?`}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                                className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                            />
                        </div>

                        {/* Impact and Rating */}
                        <div className="flex flex-col space-y-1 md:col-span-5">
                            <label className="text-xs font-medium text-gray-600">{type === 'Risk' ? 'Potential Consequence' : 'Potential Benefit'}</label>
                            <input
                                type="text"
                                placeholder={type === 'Risk' ? 'Financial loss, non-conformity, etc.' : 'Cost reduction, new market, efficiency gain.'}
                                value={consequence}
                                onChange={(e) => setConsequence(e.target.value)}
                                className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                            />
                        </div>
                        
                        {/* Rating Sliders */}
                        <div className="flex flex-col space-y-1 md:col-span-3">
                            <label className="text-xs font-medium text-gray-600">Likelihood (1-5)</label>
                            <input
                                type="range" min="1" max="5" value={likelihood} onChange={(e) => setLikelihood(parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer range-lg transition-all duration-300"
                            />
                            <div className="text-center text-sm font-semibold">{likelihood} / 5</div>
                        </div>
                        <div className="flex flex-col space-y-1 md:col-span-3">
                            <label className="text-xs font-medium text-gray-600">Severity (1-5)</label>
                            <input
                                type="range" min="1" max="5" value={severity} onChange={(e) => setSeverity(parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer range-lg transition-all duration-300"
                            />
                            <div className="text-center text-sm font-semibold">{severity} / 5</div>
                        </div>
                        <div className="flex flex-col space-y-1 md:col-span-1 text-center items-center justify-center">
                            <label className="text-xs font-bold text-gray-600">Score</label>
                            <PriorityBadge score={priorityScore} />
                        </div>

                        {/* Action Plan, Due Date, Status */}
                        <div className="flex flex-col space-y-1 md:col-span-6">
                            <label className="text-xs font-medium text-gray-600">Action Plan</label>
                            <input
                                type="text"
                                placeholder={type === 'Risk' ? 'Action to mitigate the risk' : 'Action to realize the opportunity'}
                                value={actionPlan}
                                onChange={(e) => setActionPlan(e.target.value)}
                                required
                                className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                            />
                        </div>
                        <div className="flex flex-col space-y-1 md:col-span-2">
                            <label className="text-xs font-medium text-gray-600">Due Date</label>
                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                required
                                className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                            />
                        </div>
                        <div className="flex flex-col space-y-1 md:col-span-2">
                            <label className="text-xs font-medium text-gray-600">Status</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as RiskOpportunityRecord['status'])}
                                className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition appearance-none bg-white"
                            >
                                <option value="Open">Open</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Closed">Closed</option>
                            </select>
                        </div>

                        <motion.button
                            type="submit"
                            disabled={isSubmitting}
                            className="md:col-span-2 bg-indigo-600 text-white font-bold p-3 rounded-lg hover:bg-indigo-700 transition disabled:bg-indigo-400 shadow-md mt-auto h-full"
                            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit Entry'}
                        </motion.button>
                        
                        {message && (
                            <p className="md:col-span-12 mt-2 text-center font-semibold text-indigo-600">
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
const DetailModal: React.FC<{ record: RiskOpportunityRecord, onClose: () => void, userId: string }> = ({ record, onClose, userId }) => {
    const [currentRecord, setCurrentRecord] = useState<RiskOpportunityRecord>(record);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');

    const handleUpdate = (field: keyof RiskOpportunityRecord, value: any) => {
        setCurrentRecord(prev => {
            const updated = { ...prev, [field]: value };
            if (field === 'likelihood' || field === 'severity') {
                const newLikelihood = field === 'likelihood' ? value : prev.likelihood;
                const newSeverity = field === 'severity' ? value : prev.severity;
                updated.priority_score = newLikelihood * newSeverity;
            }
            return updated;
        });
    };

    const handleSave = async () => {
        setIsSaving(true);
        setMessage('');

        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/risk_opportunity_register/${currentRecord.id}`);
            
            // Prepare data for Firestore: exclude the 'id' field
            const { id, created_at, ...dataToSave } = currentRecord;

            await setDoc(docRef, { ...dataToSave, created_at });
            setMessage('Record updated successfully!');
            setTimeout(onClose, 1500); 
        } catch (error) {
            console.error("Error saving record:", error);
            setMessage('Error saving record. Check console.');
        } finally {
            setIsSaving(false);
        }
    };
    
    const getTypeColor = (type: RiskOpportunityRecord['type']) => type === 'Risk' ? 'text-red-600' : 'text-amber-500';
    const getHeaderIcon = type === 'Risk' ? <AlertTriangle size={28} /> : <Lightbulb size={28} />;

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
                    <h2 className={`text-3xl font-bold ${getTypeColor(currentRecord.type)} flex items-center gap-2`}>
                        {getHeaderIcon} {currentRecord.type}: {currentRecord.description}
                    </h2>
                    <motion.button 
                        onClick={onClose}
                        className="p-2 rounded-full bg-indigo-500 text-white hover:bg-indigo-600 transition"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <XCircle size={20} className="text-white" />
                    </motion.button>
                </div>
                
                <CardContent className="space-y-6">
                    {/* Key Details */}
                    <div className="grid grid-cols-3 gap-4 pb-4 border-b">
                        <div className="font-semibold text-gray-700">Area: <span className="font-normal text-gray-900 block mt-1">{currentRecord.area}</span></div>
                        <div className="font-semibold text-gray-700">Status: 
                            <select 
                                value={currentRecord.status} 
                                onChange={(e) => handleUpdate('status', e.target.value as RiskOpportunityRecord['status'])}
                                className="font-bold text-gray-900 block mt-1 p-2 border rounded-lg"
                            >
                                <option value="Open">Open</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Closed">Closed</option>
                            </select>
                        </div>
                        <div className="font-semibold text-gray-700 flex flex-col">Priority Score: <PriorityBadge score={currentRecord.priority_score} /></div>
                    </div>
                    
                    {/* Action Plan */}
                    <div className="border p-4 rounded-lg bg-gray-50 space-y-3">
                        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2"><CornerDownRight size={20} /> Action Plan Details</h3>
                        
                        <div className="flex flex-col space-y-1">
                            <label className="text-sm font-medium text-gray-600">Action Plan</label>
                            <textarea
                                rows={3}
                                value={currentRecord.action_plan}
                                onChange={(e) => handleUpdate('action_plan', e.target.value)}
                                className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col space-y-1">
                                <label className="text-sm font-medium text-gray-600">Due Date</label>
                                <input
                                    type="date"
                                    value={currentRecord.due_date}
                                    onChange={(e) => handleUpdate('due_date', e.target.value)}
                                    className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                                />
                            </div>
                            <div className="flex flex-col space-y-1">
                                <label className="text-sm font-medium text-gray-600">Consequence/Benefit</label>
                                <input
                                    type="text"
                                    value={currentRecord.consequence}
                                    onChange={(e) => handleUpdate('consequence', e.target.value)}
                                    className="p-3 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition"
                                />
                            </div>
                        </div>
                    </div>
                    
                    {/* Rating Modification */}
                    <div className="border p-4 rounded-lg bg-gray-50 space-y-3">
                         <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Zap size={20} /> Impact Rating</h3>
                         <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col space-y-1">
                                <label className="text-sm font-medium text-gray-600">Likelihood (1-5)</label>
                                <input
                                    type="range" min="1" max="5" value={currentRecord.likelihood} onChange={(e) => handleUpdate('likelihood', parseInt(e.target.value))}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer range-lg transition-all duration-300"
                                />
                                <div className="text-center text-lg font-bold">{currentRecord.likelihood} / 5</div>
                            </div>
                            <div className="flex flex-col space-y-1">
                                <label className="text-sm font-medium text-gray-600">Severity (1-5)</label>
                                <input
                                    type="range" min="1" max="5" value={currentRecord.severity} onChange={(e) => handleUpdate('severity', parseInt(e.target.value))}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer range-lg transition-all duration-300"
                                />
                                <div className="text-center text-lg font-bold">{currentRecord.severity} / 5</div>
                            </div>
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
                            <Save size={20} className="inline mr-2" /> {isSaving ? 'Saving Updates...' : 'Save Record Updates'}
                        </motion.button>
                        {message && <p className={`mt-4 text-center font-semibold text-indigo-600`}>{message}</p>}
                    </div>
                </CardContent>
            </motion.div>
        </motion.div>
    );
};


// --- Register Table Component ---
const RoTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [roList, setRoList] = useState<RiskOpportunityRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedRecord, setSelectedRecord] = useState<RiskOpportunityRecord | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<'All' | 'Risk' | 'Opportunity'>('All');
    const [filterStatus, setFilterStatus] = useState<'All' | 'Open' | 'In Progress' | 'Closed'>('Open');

    const roCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/risk_opportunity_register`);
    
    useEffect(() => {
        if (!userId) return;

        const roQuery = query(roCollectionRef);

        console.log("Listening to Risk/Opportunity Register...");

        const unsubscribe = onSnapshot(roQuery, (snapshot) => {
            const list: RiskOpportunityRecord[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<RiskOpportunityRecord, 'id'>;
                // Add computation in case the data doesn't have it (for new fields)
                list.push({ 
                    id: doc.id, 
                    ...data, 
                    priority_score: data.likelihood * data.severity 
                });
            });
            // Sort by priority score descending
            list.sort((a, b) => b.priority_score - a.priority_score);
            setRoList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to R&O Register:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);

    const handleDelete = async (id: string, description: string) => {
        if (!window.confirm(`Are you sure you want to delete the record for: "${description}"? This action cannot be undone.`)) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/risk_opportunity_register/${id}`);
            await deleteDoc(docRef);
            console.log("R&O record deleted:", id);
        } catch (error) {
            console.error("Error deleting record:", error);
        }
    };

    const getStatusColor = (status: RiskOpportunityRecord['status']) => {
        switch (status) {
            case 'Closed': return 'bg-gray-100 text-gray-800';
            case 'In Progress': return 'bg-blue-100 text-blue-800';
            case 'Open': return 'bg-red-100 text-red-800';
        }
    };

    const filteredList = useMemo(() => {
        const lowerSearchTerm = searchTerm.toLowerCase();
        
        return roList.filter(record => {
            const matchesType = filterType === 'All' || record.type === filterType;
            const matchesStatus = filterStatus === 'All' || record.status === filterStatus;
            const matchesSearch = record.description.toLowerCase().includes(lowerSearchTerm) ||
                                  record.area.toLowerCase().includes(lowerSearchTerm);
                                  
            return matchesType && matchesStatus && matchesSearch;
        });
    }, [roList, searchTerm, filterType, filterStatus]);

    if (isLoading) {
        return <div className="text-center p-10 text-lg text-indigo-700">Loading Risk and Opportunity Register...</div>;
    }

    return (
        <Card>
            <CardContent className="p-0">
                {/* Filter and Search Bar */}
                <div className="flex flex-col sm:flex-row justify-between items-center p-6 border-b bg-gray-50 space-y-4 sm:space-y-0">
                    <div className="flex space-x-4">
                        <select 
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value as typeof filterType)}
                            className="p-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white text-sm"
                        >
                            <option value="All">All Types</option>
                            <option value="Risk">Risk</option>
                            <option value="Opportunity">Opportunity</option>
                        </select>
                        <select 
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
                            className="p-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white text-sm"
                        >
                            <option value="All">All Statuses</option>
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Closed">Closed</option>
                        </select>
                    </div>
                    <div className="relative w-full sm:w-64">
                        <input
                            type="text"
                            placeholder="Search Description or Area..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full p-2 pl-10 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition text-sm"
                        />
                        <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    </div>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-white">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">
                                    Type
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-3/12">
                                    Description & Area
                                </th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">
                                    Score
                                </th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-2/12">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-2/12">
                                    Due Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-2/12">
                                    Action Plan
                                </th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">
                                    Edit
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredList.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500 italic">
                                        No risks or opportunities found matching the criteria.
                                    </td>
                                </tr>
                            ) : (
                                filteredList.map((record) => {
                                    const typeColor = record.type === 'Risk' ? 'text-red-600' : 'text-amber-500';
                                    const typeIcon = record.type === 'Risk' ? <AlertTriangle size={14} className="inline mr-1" /> : <Lightbulb size={14} className="inline mr-1" />;

                                    return (
                                        <motion.tr 
                                            key={record.id} 
                                            initial={{ opacity: 0, y: 10 }} 
                                            animate={{ opacity: 1, y: 0 }} 
                                            transition={{ duration: 0.3 }}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className={`px-6 py-4 text-sm font-bold ${typeColor}`}>
                                                {typeIcon} {record.type}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                                                {record.description}
                                                <div className="text-xs italic text-gray-500">Area: {record.area}</div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <PriorityBadge score={record.priority_score} />
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(record.status)}`}>
                                                    {record.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center text-sm text-gray-600">
                                                {record.due_date}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600 truncate max-w-xs">
                                                {record.action_plan}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium space-x-2">
                                                <button 
                                                    onClick={() => setSelectedRecord(record)}
                                                    className="text-indigo-600 hover:text-indigo-900 p-1 rounded-full hover:bg-indigo-100 transition"
                                                    title="View / Update Record"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(record.id, record.description)}
                                                    className="text-gray-400 hover:text-red-600 p-1 rounded-full hover:bg-gray-50 transition"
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
                    <TrendingUp size={16} className="inline mr-2 text-indigo-600"/> 
                    HLS 6.1 requires the organization to plan actions to address risks and opportunities. High scores (above 15) demand immediate attention.
                </div>
            </CardContent>
            
            <AnimatePresence>
                {selectedRecord && (
                    <DetailModal 
                        record={selectedRecord} 
                        onClose={() => setSelectedRecord(null)}
                        userId={userId}
                    />
                )}
            </AnimatePresence>
        </Card>
    );
};


// --- Main Page Component ---
const RiskOpportunityPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Risk and Opportunity Register (HLS 6.1)">
             <div className="text-center p-20 text-lg text-indigo-700 font-semibold">
                ✨ Accessing Strategic Planning Register...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Risk and Opportunity Register (HLS 6.1)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Risk and Opportunity Register is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Risk and Opportunity Register (HLS 6.1)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-indigo-900 flex items-center justify-center gap-3">
                        <TrendingUp size={32} /> Risk & Opportunity Register
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        Planning actions to address risks and capitalize on opportunities (ISO 9001:2015 Clause 6.1).
                    </p>
                </header>

                <RoForm userId={userId} />
                <RoTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default RiskOpportunityPage;