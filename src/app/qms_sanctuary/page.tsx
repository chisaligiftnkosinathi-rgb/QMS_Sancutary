'use client';

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
    AlertTriangle, Users, FileText, Calendar, 
    TrendingUp, HardHat, XCircle, Clock, Check,
    Shield, Briefcase
} from 'lucide-react';

// --- FIREBASE IMPORTS AND GLOBAL CONFIG SETUP ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, User } from 'firebase/auth';
import { 
    getFirestore, doc, onSnapshot, setLogLevel 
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
 * 📊 QMS Dashboard Metrics Type
 * Represents the structure of the consecrated ledger document in Firestore.
 */
interface QMSMetrics {
    totalNCs: number;
    openNCs: number;
    overdueCAPAs: number;
    highRisks: number;
    mediumRisks: number;
    lowRisks: number;
    personnelTotal: number;
    trainingOverdue: number;
    equipmentOverdueCalibration: number;
    documentsAwaitingApproval: number;
    upcomingAudits: number;
    managementReviewPending: boolean;
    lastReviewDate: string;
    // Mock values for initial state
    [key: string]: any; 
}

const INITIAL_METRICS: QMSMetrics = {
    totalNCs: 0, openNCs: 0, overdueCAPAs: 0,
    highRisks: 0, mediumRisks: 0, lowRisks: 0,
    personnelTotal: 0, trainingOverdue: 0, equipmentOverdueCalibration: 0,
    documentsAwaitingApproval: 0, upcomingAudits: 0, managementReviewPending: true,
    lastReviewDate: "N/A"
};


// --- Standalone Component Definitions (Simulating external libraries) ---

const Card = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <div className={`rounded-xl border bg-card text-card-foreground shadow ${className}`}>
        {children}
    </div>
);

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
        // 1. Set up Auth Listener
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
            } else {
                // 2. Sign in if no user is present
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


// --- Dashboard Component ---

const QMSDashboardPage: React.FC = () => {
    const { isAuthenticated, userId, isAuthReady } = useFirebaseAuth(); 
    const [qmsMetrics, setQMSMetrics] = useState<QMSMetrics>(INITIAL_METRICS);
    const [isLoading, setIsLoading] = useState(true);

    // --- FIRESTORE DATA FETCHING: The Consecrated Ledger ---
    useEffect(() => {
        if (!isAuthReady || !userId) {
            setIsLoading(!isAuthReady);
            return;
        }

        // Define the path to the single, aggregated QMS metrics document
        const metricsDocPath = `/artifacts/${appId}/users/${userId}/qms_metrics/ledger`;
        const metricsDocRef = doc(db, metricsDocPath);

        console.log(`Listening to Metrics Ledger: ${metricsDocPath}`);
        
        // Listen for real-time updates to the ledger document
        const unsubscribe = onSnapshot(metricsDocRef, (docSnap) => {
            if (docSnap.exists()) {
                // Cast the data to the correct type, merging with initial state for safety
                const data = docSnap.data() as QMSMetrics;
                setQMSMetrics({ ...INITIAL_METRICS, ...data });
                console.log("QMS Metrics Updated:", data);
            } else {
                console.log("QMS Metrics document not found. Using initial state.");
                setQMSMetrics(INITIAL_METRICS);
            }
            setIsLoading(false);
        }, (error) => {
            console.error("Error listening to QMS Metrics:", error);
            setIsLoading(false);
        });

        return () => unsubscribe(); // Cleanup on unmount
    }, [isAuthReady, userId]);

    // UI helper for Metric Cards
    const MetricCard = ({ icon: Icon, title, value, unit = "", colorClass, link = "" }) => (
        <motion.div 
            className="flex flex-col bg-white rounded-xl shadow-lg border-t-4 p-6 space-y-2 transform hover:scale-[1.02] transition duration-300"
            style={{ borderColor: colorClass.replace('text-', '').replace('border-', '') }}
            whileHover={{ y: -5 }}
        >
            <div className="flex items-center justify-between">
                <Icon size={32} className={`${colorClass} p-1 rounded-full bg-opacity-10`} />
                <span className="text-3xl font-extrabold text-gray-900">{value}</span>
            </div>
            <h3 className="text-md font-semibold text-gray-700">{title}</h3>
            <p className="text-sm text-gray-500">{unit}</p>
            {link && (
                <a href={link} className="text-xs font-medium text-blue-600 hover:text-blue-800 transition pt-2">
                    View Register →
                </a>
            )}
        </motion.div>
    );

    // Function to determine NC/CAPA status color
    const getCAPAColor = (count: number) => {
        return count > 0 ? 'text-red-600 border-red-600' : 'text-green-600 border-green-600';
    };
    
    // Function for Management Review status
    const getReviewColor = (isPending: boolean) => {
        return isPending ? 'text-orange-600 border-orange-600' : 'text-green-600 border-green-600';
    };


    if (!isAuthReady || isLoading) {
        return <QMSLayout title="QMS Dashboard (Ledger Room)">
             <div className="text-center p-20 text-lg text-purple-700 font-semibold">
                🕊️ Establishing the connection to the Divine Ledger...
            </div>
        </QMSLayout>
    }
    
    // Should not happen with the sign-in logic, but as a safeguard:
    if (!isAuthenticated) { 
        return <QMSLayout title="QMS Dashboard (Ledger Room)">
            <div className="p-8 text-red-600 text-center font-bold">
                Access to the Consecrated Ledger is Restricted. Please verify your spiritual authority.
            </div>
        </QMSLayout>;
    }


    return (
        <QMSLayout title="QMS Dashboard (Ledger Room)">
            <motion.main 
                className="p-8 space-y-10 max-w-7xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                {/* Header & Spiritual Context */}
                <header className="text-center space-y-2 pb-6 border-b border-gray-200">
                    <h1 className="text-4xl font-extrabold text-purple-900">
                        📊 The Ledger Room: Divine Order Snapshot
                    </h1>
                    <p className="italic text-gray-600 text-lg">
                        A real-time reflection of stewardship, precision, and alignment with the Kingdom Standard (ISO HLS).
                    </p>
                    <p className="text-xs text-gray-400">User ID: {userId}</p>
                </header>

                {/* Section 1: Review & Improvement (HLS 9 & 10) - The Heart of the Audit */}
                <section className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-800 border-b-2 border-red-400 pb-2 flex items-center gap-2">
                        <TrendingUp size={24} className="text-red-600" /> Review & Improvement Status (HLS 9 & 10)
                    </h2>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <MetricCard 
                            icon={AlertTriangle} 
                            title="Open Non-Conformities" 
                            value={qmsMetrics.openNCs} 
                            unit={`Out of ${qmsMetrics.totalNCs} Total`}
                            colorClass={getCAPAColor(qmsMetrics.openNCs)}
                            link="/qms_sanctuary/ncapa-log"
                        />
                         <MetricCard 
                            icon={XCircle} 
                            title="Overdue CAPAs" 
                            value={qmsMetrics.overdueCAPAs} 
                            unit="Immediate action required to restore order."
                            colorClass={getCAPAColor(qmsMetrics.overdueCAPAs)}
                            link="/qms_sanctuary/ncapa-log"
                        />
                        <MetricCard 
                            icon={Calendar} 
                            title="Upcoming Audits" 
                            value={qmsMetrics.upcomingAudits} 
                            unit="Number of internal audits scheduled."
                            colorClass="text-blue-600 border-blue-600"
                            link="/qms_sanctuary/audit-schedule"
                        />
                        <MetricCard 
                            icon={Users} 
                            title="Management Review" 
                            value={qmsMetrics.managementReviewPending ? "Pending" : "Complete"} 
                            unit={`Last: ${qmsMetrics.lastReviewDate}`}
                            colorClass={getReviewColor(qmsMetrics.managementReviewPending)}
                            link="/qms_sanctuary/management-review-log"
                        />
                    </div>
                </section>
                
                {/* Section 2: Risk and Opportunity (HLS 6.1) - Fences of Protection */}
                <section className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-800 border-b-2 border-orange-400 pb-2 flex items-center gap-2">
                        <Shield size={24} className="text-orange-600" /> Risk & Opportunity Exposure (HLS 6.1)
                    </h2>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <MetricCard 
                            icon={AlertTriangle} 
                            title="High / Extreme Risks" 
                            value={qmsMetrics.highRisks} 
                            unit="Requires immediate mitigation action."
                            colorClass="text-red-600 border-red-600"
                            link="/qms_sanctuary/risk-register"
                        />
                        <MetricCard 
                            icon={AlertTriangle} 
                            title="Medium Risks" 
                            value={qmsMetrics.mediumRisks} 
                            unit="Requires scheduled mitigation plan."
                            colorClass="text-orange-500 border-orange-500"
                            link="/qms_sanctuary/risk-register"
                        />
                        <MetricCard 
                            icon={Check} 
                            title="Low Risks" 
                            value={qmsMetrics.lowRisks} 
                            unit="Acceptable and monitored."
                            colorClass="text-green-600 border-green-600"
                            link="/qms_sanctuary/risk-register"
                        />
                    </div>
                </section>

                {/* Section 3: Personnel & Resources (HLS 7) - Stewardship of the Tools */}
                <section className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-800 border-b-2 border-blue-400 pb-2 flex items-center gap-2">
                        <Briefcase size={24} className="text-blue-600" /> Personnel, Equipment & Documents (HLS 7)
                    </h2>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <MetricCard 
                            icon={Users} 
                            title="Personnel Count" 
                            value={qmsMetrics.personnelTotal} 
                            unit="Total souls in the ministry/organization."
                            colorClass="text-blue-600 border-blue-600"
                            link="/qms_sanctuary/personnel-register"
                        />
                        <MetricCard 
                            icon={Clock} 
                            title="Training Overdue" 
                            value={qmsMetrics.trainingOverdue} 
                            unit="Critical competence renewal required."
                            colorClass={getCAPAColor(qmsMetrics.trainingOverdue)}
                            link="/qms_sanctuary/training-log"
                        />
                        <MetricCard 
                            icon={HardHat} 
                            title="Calibration Overdue" 
                            value={qmsMetrics.equipmentOverdueCalibration} 
                            unit="Equipment must be restored to truth."
                            colorClass={getCAPAColor(qmsMetrics.equipmentOverdueCalibration)}
                            link="/qms_sanctuary/equipment-register"
                        />
                        <MetricCard 
                            icon={FileText} 
                            title="Docs Awaiting Approval" 
                            value={qmsMetrics.documentsAwaitingApproval} 
                            unit="Scrolls pending final consecration."
                            colorClass="text-purple-600 border-purple-600"
                            link="/qms_sanctuary/document-change-control-log"
                        />
                    </div>
                </section>
                
                {/* Footer Reflection */}
                <footer className="text-center text-gray-500 mt-10 text-sm space-y-1 pt-6 border-t">
                    <p className="text-lg text-purple-700 font-semibold">
                        “The Lord will maintain the cause of the afflicted, and the right of the poor.” — Psalm 140:12
                    </p>
                    <p>This Ledger reflects the truth and mercy in all our operations.</p>
                </footer>
            </motion.main>
        </QMSLayout>
    );
};

export default QMSDashboardPage;