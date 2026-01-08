'use client';

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Wrench, Plus, Trash2, Edit, Save, CalendarCheck, Clock, Layers, Maximize2, AlertTriangle, ChevronDown, ChevronUp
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
 * ✨ Equipment Record Model (HLS 7.1.5)
 */
interface MaintenanceLogEntry {
    date: string; // YYYY-MM-DD
    type: 'Routine Maintenance' | 'Repair' | 'Internal Check';
    description: string;
    performed_by: string;
}

interface CalibrationLogEntry {
    date: string; // YYYY-MM-DD
    due_date: string; // YYYY-MM-DD
    certificate_ref: string;
    result: 'Pass' | 'Fail';
    performed_by: string; // Internal or External Calibrator
}

interface EquipmentRecord {
    id: string; // Firestore document ID
    asset_id: string; // Unique ID (e.g., EQ-001)
    name: string; // Equipment name (e.g., Digital Caliper)
    location: string; // Dept/Area (e.g., Inspection Bay)
    status: 'In Use' | 'Out of Service' | 'Awaiting Cal';
    last_calibration: string; // Date of last calibration (YYYY-MM-DD)
    next_calibration: string; // Date next calibration is due (YYYY-MM-DD)
    calibration_log: CalibrationLogEntry[];
    maintenance_log: MaintenanceLogEntry[];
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

// --- Helper for Date Manipulation ---
const addDays = (dateStr: string, days: number): string => {
    const date = new Date(dateStr);
    date.setDate(date.getDate() + days);
    return date.toISOString().substring(0, 10);
};

// --- Equipment Registration Form ---
const EquipmentForm: React.FC<{ userId: string }> = ({ userId }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [name, setName] = useState('');
    const [assetId, setAssetId] = useState('');
    const [location, setLocation] = useState('');
    const [lastCal, setLastCal] = useState(new Date().toISOString().substring(0, 10));
    const [nextCal, setNextCal] = useState(addDays(new Date().toISOString().substring(0, 10), 365));
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const equipmentCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/calibration_log`);

    const resetForm = useCallback(() => {
        setName('');
        setAssetId('');
        setLocation('');
        setLastCal(new Date().toISOString().substring(0, 10));
        setNextCal(addDays(new Date().toISOString().substring(0, 10), 365));
        setMessage('');
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !assetId || !location) {
            setMessage('Name, Asset ID, and Location are mandatory.');
            return;
        }

        setIsSubmitting(true);
        setMessage('');

        try {
            await addDoc(equipmentCollectionRef, {
                asset_id: assetId.toUpperCase(),
                name,
                location,
                status: 'In Use', 
                last_calibration: lastCal,
                next_calibration: nextCal,
                calibration_log: [],
                maintenance_log: [],
                created_at: Date.now(),
            } as Omit<EquipmentRecord, 'id'>);
            
            setMessage(`🛠️ Equipment ${assetId.toUpperCase()} - ${name} added successfully!`);
            setIsAdding(false);
            resetForm();
        } catch (error) {
            console.error("Error logging equipment:", error);
            setMessage('Error logging equipment. Check console.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="mb-8 border-t-4 border-emerald-600">
            <CardContent>
                <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-bold text-emerald-800 flex items-center gap-2">
                        <Maximize2 size={24} /> Register New Measuring Equipment (HLS 7.1.5)
                    </h3>
                    <motion.button
                        onClick={() => setIsAdding(!isAdding)}
                        className="bg-emerald-500 text-white font-bold p-2 rounded-full hover:bg-emerald-600 transition shadow-md"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        {isAdding ? <CalendarCheck size={20} /> : <Plus size={20} />}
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
                            placeholder="Asset ID (e.g., CAL-001)"
                            value={assetId}
                            onChange={(e) => setAssetId(e.target.value)}
                            required
                            className="p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                        />
                        <input
                            type="text"
                            placeholder="Equipment Name (e.g., Micrometer)"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className="md:col-span-2 p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                        />
                        <input
                            type="text"
                            placeholder="Location / Department"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            required
                            className="p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                        />
                        
                        <label className="flex flex-col space-y-1">
                            <span className="text-xs font-medium text-gray-600">Initial Last Calibration Date</span>
                            <input
                                type="date"
                                value={lastCal}
                                onChange={(e) => setLastCal(e.target.value)}
                                required
                                className="p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                            />
                        </label>
                        <label className="flex flex-col space-y-1">
                            <span className="text-xs font-medium text-gray-600">Initial Next Calibration Date</span>
                            <input
                                type="date"
                                value={nextCal}
                                onChange={(e) => setNextCal(e.target.value)}
                                required
                                className="p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                            />
                        </label>
                        <motion.button
                            type="submit"
                            disabled={isSubmitting}
                            className="md:col-span-4 bg-emerald-600 text-white font-bold p-3 rounded-lg hover:bg-emerald-700 transition disabled:bg-emerald-400 shadow-md mt-2"
                            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                        >
                            {isSubmitting ? 'Registering...' : 'Register Equipment'}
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


// --- Detail Modal Component ---
const EquipmentDetailModal: React.FC<{ record: EquipmentRecord, onClose: () => void, userId: string }> = ({ record, onClose, userId }) => {
    const [currentRecord, setCurrentRecord] = useState<EquipmentRecord>(record);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');
    
    // Calibration Log State
    const [calDate, setCalDate] = useState(new Date().toISOString().substring(0, 10));
    const [calDueDate, setCalDueDate] = useState(addDays(new Date().toISOString().substring(0, 10), 365));
    const [calCert, setCalCert] = useState('');
    const [calResult, setCalResult] = useState<CalibrationLogEntry['result']>('Pass');
    const [calPerformedBy, setCalPerformedBy] = useState('');

    // Maintenance Log State
    const [maintDate, setMaintDate] = useState(new Date().toISOString().substring(0, 10));
    const [maintType, setMaintType] = useState<MaintenanceLogEntry['type']>('Routine Maintenance');
    const [maintDesc, setMaintDesc] = useState('');
    const [maintPerformedBy, setMaintPerformedBy] = useState('');
    
    const handleUpdate = (field: keyof EquipmentRecord, value: any) => {
        setCurrentRecord(prev => ({ ...prev, [field]: value }));
    };
    
    const handleAddCalibration = () => {
        if (!calCert || !calPerformedBy) {
            setMessage('Certificate Ref and Performed By are required for calibration.');
            return;
        }
        const newEntry: CalibrationLogEntry = {
            date: calDate,
            due_date: calDueDate,
            certificate_ref: calCert,
            result: calResult,
            performed_by: calPerformedBy
        };
        
        setCurrentRecord(prev => ({
            ...prev,
            calibration_log: [newEntry, ...prev.calibration_log], 
            last_calibration: newEntry.date,
            next_calibration: newEntry.due_date,
            status: newEntry.result === 'Pass' ? 'In Use' : 'Out of Service'
        }));
        
        // Reset form fields
        setCalCert('');
        setCalPerformedBy('');
        setCalDate(new Date().toISOString().substring(0, 10));
        setCalDueDate(addDays(new Date().toISOString().substring(0, 10), 365));
        setMessage('Calibration added locally. Click "Save Record" to finalize.');
    };
    
    const handleRemoveCalibration = (indexToRemove: number) => {
        setCurrentRecord(prev => ({
            ...prev,
            calibration_log: prev.calibration_log.filter((_, index) => index !== indexToRemove)
        }));
        setMessage('Calibration removed locally. Click "Save Record" to finalize.');
    };
    
    const handleAddMaintenance = () => {
        if (!maintDesc || !maintPerformedBy) {
            setMessage('Maintenance description and Performed By are required.');
            return;
        }
        const newEntry: MaintenanceLogEntry = {
            date: maintDate,
            type: maintType,
            description: maintDesc,
            performed_by: maintPerformedBy
        };
        
        setCurrentRecord(prev => ({
            ...prev,
            maintenance_log: [newEntry, ...prev.maintenance_log], 
        }));
        
        // Reset form fields
        setMaintDesc('');
        setMaintPerformedBy('');
        setMessage('Maintenance added locally. Click "Save Record" to finalize.');
    };
    
    const handleRemoveMaintenance = (indexToRemove: number) => {
        setCurrentRecord(prev => ({
            ...prev,
            maintenance_log: prev.maintenance_log.filter((_, index) => index !== indexToRemove)
        }));
        setMessage('Maintenance removed locally. Click "Save Record" to finalize.');
    };


    const handleSave = async () => {
        setIsSaving(true);
        setMessage('');

        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/calibration_log/${currentRecord.id}`);
            
            // Prepare data for Firestore: exclude the 'id' field
            const { id, created_at, ...dataToSave } = currentRecord;

            await setDoc(docRef, { ...dataToSave, created_at });
            setMessage('Equipment record updated successfully!');
            setTimeout(onClose, 1500); 
        } catch (error) {
            console.error("Error saving record:", error);
            setMessage('Error saving record. Check console.');
        } finally {
            setIsSaving(false);
        }
    };
    
    const getStatusColor = (status: EquipmentRecord['status']) => {
        switch (status) {
            case 'Out of Service': return 'bg-red-100 text-red-800 border-red-300';
            case 'Awaiting Cal': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            case 'In Use': return 'bg-green-100 text-green-800 border-green-300';
        }
    };
    
    const getDaysUntilCal = (dueDateStr: string): { days: number, isOverdue: boolean } => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(dueDateStr);
        dueDate.setHours(0, 0, 0, 0);
        
        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return { days: diffDays, isOverdue: diffDays < 0 };
    };
    
    const calStatus = getDaysUntilCal(currentRecord.next_calibration);

    return (
        <motion.div 
            className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            <motion.div 
                className="bg-white rounded-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative"
                initial={{ y: 50, scale: 0.9 }}
                animate={{ y: 0, scale: 1 }}
                exit={{ y: 50, scale: 0.9 }}
            >
                <div className="sticky top-0 p-6 border-b bg-emerald-50 flex justify-between items-center z-10">
                    <h2 className="text-3xl font-bold text-emerald-800 flex items-center gap-2">
                        <Wrench size={28} /> {currentRecord.name} (Asset: {currentRecord.asset_id})
                    </h2>
                    <motion.button 
                        onClick={onClose}
                        className="p-2 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 transition"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <Plus size={20} className="rotate-45" />
                    </motion.button>
                </div>
                
                <CardContent className="space-y-6">
                    {/* Header Details */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pb-4 border-b">
                        <div className="font-semibold text-gray-700">Location: <span className="font-normal text-gray-900 block mt-1">{currentRecord.location}</span></div>
                        <div className="font-semibold text-gray-700">Last Cal: <span className="font-normal text-gray-900 block mt-1">{currentRecord.last_calibration}</span></div>
                        <div className="font-semibold text-gray-700">Next Cal Due: <span className={`font-bold block mt-1 ${calStatus.isOverdue ? 'text-red-600' : 'text-emerald-600'}`}>{currentRecord.next_calibration}</span></div>
                        <div className="font-semibold text-gray-700">Cal Status: <span className={`font-bold block mt-1 ${calStatus.isOverdue ? 'text-red-600' : 'text-gray-900'}`}>{calStatus.isOverdue ? `OVERDUE by ${-calStatus.days} days` : `${calStatus.days} days remaining`}</span></div>
                        <div className={`p-2 rounded-lg text-center font-bold text-sm ${getStatusColor(currentRecord.status)}`}>
                            {currentRecord.status}
                        </div>
                    </div>
                    
                    {/* Main Equipment Status */}
                    <div className="border p-4 rounded-lg bg-gray-50 space-y-3">
                        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Layers size={20} /> Equipment Control Status</h3>
                        
                        <div className="grid grid-cols-3 gap-4">
                            <div className="flex flex-col space-y-1">
                                <label className="text-sm font-medium text-gray-600">Overall Equipment Status</label>
                                <select 
                                    value={currentRecord.status} 
                                    onChange={(e) => handleUpdate('status', e.target.value as EquipmentRecord['status'])}
                                    className={`p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition appearance-none bg-white ${getStatusColor(currentRecord.status)}`}
                                >
                                    <option value="In Use">In Use (Calibrated)</option>
                                    <option value="Awaiting Cal">Awaiting Calibration/Maintenance</option>
                                    <option value="Out of Service">Out of Service / Failed Cal</option>
                                </select>
                            </div>
                            <div className="flex flex-col space-y-1">
                                <label className="text-sm font-medium text-gray-600">Asset ID (For Labeling)</label>
                                <input
                                    type="text"
                                    value={currentRecord.asset_id}
                                    onChange={(e) => handleUpdate('asset_id', e.target.value)}
                                    className="p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                                />
                            </div>
                            <div className="flex flex-col space-y-1">
                                <label className="text-sm font-medium text-gray-600">Location</label>
                                <input
                                    type="text"
                                    value={currentRecord.location}
                                    onChange={(e) => handleUpdate('location', e.target.value)}
                                    className="p-3 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                                />
                            </div>
                        </div>
                    </div>
                    
                    {/* Calibration Log Section */}
                    <div className="border p-4 rounded-lg bg-blue-50 space-y-4">
                        <h3 className="text-xl font-bold text-blue-800 flex items-center gap-2"><CalendarCheck size={20} /> Calibration Log</h3>
                        
                        {/* Add Calibration Form */}
                        <div className="p-4 border border-blue-200 rounded-lg bg-white grid grid-cols-6 gap-3">
                            <input type="date" value={calDate} onChange={(e) => setCalDate(e.target.value)} className="p-2 border rounded-lg col-span-1" required />
                            <input type="date" value={calDueDate} onChange={(e) => setCalDueDate(e.target.value)} className="p-2 border rounded-lg col-span-1" required title="Next Due Date" />
                            <input type="text" placeholder="Certificate Ref" value={calCert} onChange={(e) => setCalCert(e.target.value)} className="p-2 border rounded-lg col-span-1" required />
                            <input type="text" placeholder="Calibrated By (Vendor/Internal)" value={calPerformedBy} onChange={(e) => setCalPerformedBy(e.target.value)} className="p-2 border rounded-lg col-span-1" required />
                            <select value={calResult} onChange={(e) => setCalResult(e.target.value as CalibrationLogEntry['result'])} className="p-2 border rounded-lg col-span-1 text-sm appearance-none bg-white">
                                <option value="Pass">Pass</option>
                                <option value="Fail">Fail</option>
                            </select>
                             <motion.button
                                type="button"
                                onClick={handleAddCalibration}
                                className="col-span-1 bg-blue-600 text-white font-bold p-2 rounded-lg hover:bg-blue-700 transition shadow-sm text-sm"
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                            >
                                Add Cal
                            </motion.button>
                        </div>
                        
                        {/* Calibration List */}
                        <div className="max-h-60 overflow-y-auto space-y-2">
                            {currentRecord.calibration_log.length > 0 ? (
                                currentRecord.calibration_log.map((entry, index) => (
                                    <div key={index} className="flex justify-between items-center p-3 border rounded-lg bg-white shadow-sm hover:bg-blue-50">
                                        <div className="text-sm grid grid-cols-5 gap-4 w-full">
                                            <div className="font-semibold text-gray-800 col-span-2">Cert: {entry.certificate_ref}</div>
                                            <div className="text-xs text-gray-500">Date: {entry.date}</div>
                                            <div className={`text-xs font-bold ${entry.result === 'Pass' ? 'text-green-600' : 'text-red-600'}`}>{entry.result}</div>
                                            <div className="text-xs text-gray-500 italic">Due: {entry.due_date}</div>
                                        </div>
                                        <motion.button
                                            onClick={() => handleRemoveCalibration(index)}
                                            className="text-gray-400 hover:text-red-500 p-1 rounded-full ml-4"
                                            whileHover={{ scale: 1.2 }}
                                            whileTap={{ scale: 0.9 }}
                                        >
                                            <Trash2 size={16} />
                                        </motion.button>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-gray-500 italic p-4">No calibration records logged yet.</p>
                            )}
                        </div>
                    </div>
                    
                    {/* Maintenance Log Section */}
                    <div className="border p-4 rounded-lg bg-purple-50 space-y-4">
                        <h3 className="text-xl font-bold text-purple-800 flex items-center gap-2"><Wrench size={20} /> Maintenance Log</h3>
                        
                        {/* Add Maintenance Form */}
                        <div className="p-4 border border-purple-200 rounded-lg bg-white grid grid-cols-4 gap-3">
                            <input type="date" value={maintDate} onChange={(e) => setMaintDate(e.target.value)} className="p-2 border rounded-lg col-span-1" required />
                            <select value={maintType} onChange={(e) => setMaintType(e.target.value as MaintenanceLogEntry['type'])} className="p-2 border rounded-lg col-span-1 text-sm appearance-none bg-white">
                                <option value="Routine Maintenance">Routine Maintenance</option>
                                <option value="Repair">Repair</option>
                                <option value="Internal Check">Internal Check</option>
                            </select>
                            <input type="text" placeholder="Description of Work Done" value={maintDesc} onChange={(e) => setMaintDesc(e.target.value)} className="p-2 border rounded-lg col-span-2" required />
                            <input type="text" placeholder="Performed By (Technician)" value={maintPerformedBy} onChange={(e) => setMaintPerformedBy(e.target.value)} className="p-2 border rounded-lg col-span-3" required />
                             <motion.button
                                type="button"
                                onClick={handleAddMaintenance}
                                className="col-span-1 bg-purple-600 text-white font-bold p-2 rounded-lg hover:bg-purple-700 transition shadow-sm text-sm"
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                            >
                                Add Maint.
                            </motion.button>
                        </div>
                        
                        {/* Maintenance List */}
                        <div className="max-h-60 overflow-y-auto space-y-2">
                            {currentRecord.maintenance_log.length > 0 ? (
                                currentRecord.maintenance_log.map((entry, index) => (
                                    <div key={index} className="flex justify-between items-center p-3 border rounded-lg bg-white shadow-sm hover:bg-purple-50">
                                        <div className="text-sm">
                                            <div className="font-semibold text-gray-800">{entry.description}</div>
                                            <div className="text-xs text-gray-500 italic">Type: {entry.type} on {entry.date} by {entry.performed_by}</div>
                                        </div>
                                        <motion.button
                                            onClick={() => handleRemoveMaintenance(index)}
                                            className="text-gray-400 hover:text-red-500 p-1 rounded-full ml-4"
                                            whileHover={{ scale: 1.2 }}
                                            whileTap={{ scale: 0.9 }}
                                        >
                                            <Trash2 size={16} />
                                        </motion.button>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-gray-500 italic p-4">No maintenance records logged yet.</p>
                            )}
                        </div>
                    </div>

                    {/* Save Button & Message */}
                    <div className="border-t pt-4">
                        <motion.button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="w-full bg-emerald-600 text-white font-bold p-3 rounded-lg hover:bg-emerald-700 transition disabled:bg-emerald-400 shadow-md"
                            whileHover={{ scale: isSaving ? 1 : 1.02 }}
                            whileTap={{ scale: isSaving ? 1 : 0.98 }}
                        >
                            <Save size={20} className="inline mr-2" /> {isSaving ? 'Saving Record...' : 'Save Equipment Updates'}
                        </motion.button>
                        {message && <p className={`mt-4 text-center font-semibold text-emerald-600`}>{message}</p>}
                    </div>
                </CardContent>
            </motion.div>
        </motion.div>
    );
};


// --- Equipment Table Component ---
const EquipmentTable: React.FC<{ userId: string }> = ({ userId }) => {
    const [equipmentList, setEquipmentList] = useState<EquipmentRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedRecord, setSelectedRecord] = useState<EquipmentRecord | null>(null);
    const [sortKey, setSortKey] = useState<'asset_id' | 'name' | 'next_calibration' | 'status'>('next_calibration');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

    const equipmentCollectionRef = collection(db, `/artifacts/${appId}/users/${userId}/calibration_log`);
    
    useEffect(() => {
        if (!userId) return;

        const equipmentQuery = query(equipmentCollectionRef);

        console.log("Listening to Calibration Log...");

        const unsubscribe = onSnapshot(equipmentQuery, (snapshot) => {
            const list: EquipmentRecord[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<EquipmentRecord, 'id'>;
                list.push({ id: doc.id, ...data });
            });
            setEquipmentList(list);
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to Calibration Log:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);
    
    // Sorting logic
    const sortedList = useMemo(() => {
        return [...equipmentList].sort((a, b) => {
            let result = 0;
            if (sortKey === 'next_calibration') {
                const dateA = new Date(a.next_calibration).getTime();
                const dateB = new Date(b.next_calibration).getTime();
                result = dateA - dateB;
            } else {
                if (a[sortKey] < b[sortKey]) result = -1;
                if (a[sortKey] > b[sortKey]) result = 1;
            }
            return sortDirection === 'asc' ? result : -result;
        });
    }, [equipmentList, sortKey, sortDirection]);

    const handleSort = (key: 'asset_id' | 'name' | 'next_calibration' | 'status') => {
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

    const getStatusColor = (status: EquipmentRecord['status']) => {
        switch (status) {
            case 'Out of Service': return 'bg-red-100 text-red-800';
            case 'Awaiting Cal': return 'bg-yellow-100 text-yellow-800';
            case 'In Use': return 'bg-green-100 text-green-800';
        }
    };
    
    const getDaysUntilCal = (dueDateStr: string): { days: number, isOverdue: boolean } => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(dueDateStr);
        dueDate.setHours(0, 0, 0, 0);
        
        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return { days: diffDays, isOverdue: diffDays < 0 };
    };

    const handleDelete = async (id: string, name: string) => {
        if (!window.confirm(`Are you sure you want to delete the record for ${name} (${id})? This action cannot be undone.`)) {
            return;
        }
        try {
            const docRef = doc(db, `/artifacts/${appId}/users/${userId}/calibration_log/${id}`);
            await deleteDoc(docRef);
            console.log("Equipment record deleted:", id);
        } catch (error) {
            console.error("Error deleting record:", error);
        }
    };
    

    if (isLoading) {
        return <div className="text-center p-10 text-lg text-emerald-700">Loading Equipment Records...</div>;
    }

    return (
        <>
            <EquipmentForm userId={userId} />

            <Card>
                <CardContent className="p-0">
                    <h3 className="p-6 text-2xl font-bold text-gray-800 flex items-center gap-2 border-b">
                        <Maximize2 size={24} /> Measuring Equipment Inventory ({equipmentList.length} Items)
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th 
                                        className="cursor-pointer px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6"
                                        onClick={() => handleSort('asset_id')}
                                    >
                                        Asset ID {renderSortIcon('asset_id')}
                                    </th>
                                    <th 
                                        className="cursor-pointer px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4"
                                        onClick={() => handleSort('name')}
                                    >
                                        Equipment Name {renderSortIcon('name')}
                                    </th>
                                    <th 
                                        className="cursor-pointer px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6"
                                        onClick={() => handleSort('next_calibration')}
                                    >
                                        Next Cal Due {renderSortIcon('next_calibration')}
                                    </th>
                                    <th 
                                        className="cursor-pointer px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6"
                                        onClick={() => handleSort('status')}
                                    >
                                        Status {renderSortIcon('status')}
                                    </th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {equipmentList.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-4 text-center text-gray-500 italic">
                                            No measuring equipment has been logged yet.
                                        </td>
                                    </tr>
                                ) : (
                                    sortedList.map((record) => {
                                        const calStatus = getDaysUntilCal(record.next_calibration);
                                        const calDateClass = calStatus.isOverdue ? 'font-bold text-red-600' : calStatus.days <= 30 ? 'font-bold text-yellow-600' : 'text-gray-800';

                                        return (
                                            <motion.tr 
                                                key={record.id} 
                                                initial={{ opacity: 0, y: 10 }} 
                                                animate={{ opacity: 1, y: 0 }} 
                                                transition={{ duration: 0.3 }}
                                                className="hover:bg-emerald-50"
                                            >
                                                <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                                                    {record.asset_id}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600">
                                                    {record.name}
                                                    <div className="text-xs italic text-indigo-500 truncate">
                                                        Location: {record.location}
                                                    </div>
                                                </td>
                                                <td className={`px-6 py-4 text-center text-sm ${calDateClass}`}>
                                                    {record.next_calibration}
                                                    {calStatus.isOverdue && <AlertTriangle size={14} className="inline ml-1 text-red-600"/>}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(record.status)}`}>
                                                        {record.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                    <button 
                                                        onClick={() => setSelectedRecord(record)}
                                                        className="text-emerald-600 hover:text-emerald-900 p-1 rounded-full hover:bg-emerald-100 transition"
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
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-6 text-sm text-gray-500 border-t mt-4">
                        <CalendarCheck size={16} className="inline mr-2 text-emerald-600"/> 
                        HLS 7.1.5 requires resources to be calibrated/verified at specified intervals or prior to use, and documented information must be retained.
                    </div>
                </CardContent>
                
                <AnimatePresence>
                    {selectedRecord && (
                        <EquipmentDetailModal 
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
const CalibrationMaintenancePage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth();

    if (!isAuthReady) {
        return <QMSLayout title="QMS Calibration and Maintenance Log (HLS 7.1.5)">
             <div className="text-center p-20 text-lg text-emerald-700 font-semibold">
                ✨ Accessing Equipment Records...
            </div>
        </QMSLayout>
    }
    
    if (!isAuthenticated || !userId) { 
        return <QMSLayout title="QMS Calibration and Maintenance Log (HLS 7.1.5)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Equipment Tracker is Restricted. Please ensure authentication is complete.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Calibration and Maintenance Log (HLS 7.1.5)">
            <motion.main 
                className="p-8 space-y-8 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold text-emerald-900 flex items-center justify-center gap-3">
                        <Wrench size={32} /> Calibration & Maintenance Log
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        Documented evidence for monitoring and measuring resources (HLS 7.1.5).
                    </p>
                </header>

                <EquipmentTable userId={userId} />
                
            </motion.main>
        </QMSLayout>
    );
};

export default CalibrationMaintenancePage;