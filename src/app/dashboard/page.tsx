// src/app/qms_sanctuary/dashboard/page.tsx - CONSECRATED VERSION

'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import HaloIndicator from "@/components/HaloIndicator";
import ReConsecrateButton from "@/components/ReConsecrateButton";
import SanctificationScroll from "@/components/SanctificationScroll";
import LivingScrollPreview from "./living-scroll/page1/components/LivingScrollPreview";
import Link from 'next/link'; // For navigation

// New Imports for Status Tracking
import React, { useState, useEffect } from 'react';
import { fetchDashboardSummary } from '@/api/summary'; // Hypothetical new API call

// Define Status Summary Structure
interface QMSSummary {
    risksOpen: number;
    objectivesIncomplete: number;
    equipmentOverdue: number;
    samplesPendingReview: number;
    proficiencyTestFails: number;
}


// --- Component for Dynamic QMS Status ---
const QMSStatusIndicator = () => {
    const [summary, setSummary] = useState<QMSSummary | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadSummary = async () => {
            try {
                // Call secured summary endpoint to get aggregate counts
                const data = await fetchDashboardSummary(); 
                setSummary(data);
            } catch (error) {
                console.error("Failed to load QMS Summary:", error);
            } finally {
                setLoading(false);
            }
        };
        // NOTE: In a real app, this should only run if the user is authenticated
        loadSummary(); 
    }, []);

    if (loading) {
        return <div className="text-center text-gray-500">Loading QMS Status...</div>;
    }

    const {
        risksOpen,
        objectivesIncomplete,
        equipmentOverdue,
        samplesPendingReview,
        proficiencyTestFails,
    } = summary || { 
        risksOpen: 0, 
        objectivesIncomplete: 0, 
        equipmentOverdue: 0, 
        samplesPendingReview: 0, 
        proficiencyTestFails: 0 
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            
            {/* 1. HLS 6.1: Planning - Risks */}
            <Link href="/qms_sanctuary/risks-opportunities" passHref>
                <Card className="hover:ring-2 hover:ring-indigo-500 transition cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Strategic Risks Open</CardTitle>
                        <span className="text-xl">⚠️</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-700">{risksOpen}</div>
                        <p className="text-xs text-muted-foreground">Requires Mitigation</p>
                    </CardContent>
                </Card>
            </Link>

            {/* 2. ISO 17025:6.4: Resources - Equipment */}
            <Link href="/qms_sanctuary/equipment" passHref>
                <Card className="hover:ring-2 hover:ring-purple-500 transition cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Calibration Overdue</CardTitle>
                        <span className="text-xl">⚙️</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-700">{equipmentOverdue}</div>
                        <p className="text-xs text-muted-foreground">Assets Non-Compliant</p>
                    </CardContent>
                </Card>
            </Link>

            {/* 3. ISO 17025:7.2: Operations - Samples */}
            <Link href="/qms_sanctuary/samples" passHref>
                <Card className="hover:ring-2 hover:ring-red-500 transition cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Samples Pending Review</CardTitle>
                        <span className="text-xl">📝</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-700">{samplesPendingReview}</div>
                        <p className="text-xs text-muted-foreground">Awaiting Final Report</p>
                    </CardContent>
                </Card>
            </Link>
            
            {/* 4. ISO 17025:7.7: QA - Proficiency */}
            <Link href="/qms_sanctuary/proficiency-testing" passHref>
                <Card className="hover:ring-2 hover:ring-teal-500 transition cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Proficiency Test Fails</CardTitle>
                        <span className="text-xl">❌</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-700">{proficiencyTestFails}</div>
                        <p className="text-xs text-muted-foreground">Requires CAPA Action</p>
                    </CardContent>
                </Card>
            </Link>

            {/* 5. HLS 6.2: Planning - Objectives */}
            <Link href="/qms_sanctuary/quality-objectives" passHref>
                <Card className="hover:ring-2 hover:ring-green-500 transition cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Objectives Incomplete</CardTitle>
                        <span className="text-xl">🎯</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-yellow-700">{objectivesIncomplete}</div>
                        <p className="text-xs text-muted-foreground">Needs Progress Check</p>
                    </CardContent>
                </Card>
            </Link>
        </div>
    );
};


// --- Main Dashboard Component ---
export default function DashboardPage() {
    return (
        <div className="space-y-8 p-6">
            
            {/* Title & Halo */}
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-extrabold text-blue-900">✨ Melos Prime Sanctuary ✨</h1>
                <p className="text-xl text-gray-600">
                    A QMS consecrated to the Lord Jesus Christ
                </p>
                <HaloIndicator day={1} />
            </div>

            {/* Sanctification Scroll — Foundation Stone */}
            <SanctificationScroll />

            {/* Living Scroll — Spirit-led Book */}
            <Card className="shadow-2xl rounded-2xl bg-white/70 backdrop-blur-sm">
                <CardHeader>
                    <CardTitle className="text-2xl text-blue-700">📜 Living Scroll — The Word in Motion</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <p className="italic text-gray-500">
                        “Your word is a lamp to my feet and a light to my path.” (Ps 119:105)
                    </p>
                    <p>
                        Dive into Spirit-led reflections, Scriptures, and guided meditations.
                    </p>
                    <LivingScrollPreview />
                    <ReConsecrateButton section="Living Scroll — The Word in Motion" />
                </CardContent>
            </Card>

            <hr className="border-t-2 border-indigo-100" />

            {/* QMS Section - CONSECRATED WITH STATUS */}
            <Card className="shadow-2xl rounded-2xl border-4 border-yellow-200">
                <CardHeader>
                    <CardTitle className="text-2xl text-yellow-800 flex items-center gap-2">
                        <span className="text-3xl">🏛️</span> QMS — The Outer Court (ISO 9001/17025 Status)
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <p className="italic text-gray-600">
                        “Let all things be done decently and in order.” (1 Cor 14:40)
                    </p>
                    <p>SOPs, audits, logs, compliance, reports. **The Status Indicators guide the work.**</p>
                    
                    {/* NEW: Dynamic QMS Status Cards */}
                    <QMSStatusIndicator /> 
                    
                    <ReConsecrateButton section="QMS — The Outer Court" />
                </CardContent>
            </Card>

            {/* Other existing sections remain, but are visually enhanced */}

            {/* Mantle Section */}
            <Card className="shadow-lg rounded-2xl">
                <CardHeader><CardTitle>👤 Mantle — The Holy Place</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                    <p className="italic text-muted-foreground">“Put on the Lord Jesus Christ.” (Rom 13:14)</p>
                    <p>Covering, consecration, responsibility before God.</p>
                    <ReConsecrateButton section="Mantle — The Holy Place" />
                </CardContent>
            </Card>

            {/* Fire Section */}
            <Card className="shadow-lg rounded-2xl">
                <CardHeader><CardTitle>🔥 Fire — The Holy of Holies</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                    <p className="italic text-muted-foreground">“Our God is a consuming fire.” (Heb 12:29)</p>
                    <p>Vision, testimonies, the Lord’s work through labs.</p>
                    <ReConsecrateButton section="Fire — The Holy of Holies" />
                </CardContent>
            </Card>

            {/* Treasury Section */}
            <Card className="shadow-lg rounded-2xl">
                <CardHeader><CardTitle>💰 Resources — The Treasury</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                    <p className="italic text-muted-foreground">“Every good gift and every perfect gift is from above.” (James 1:17)</p>
                    <p>Scriptures, blueprints, daily prayer guides.</p>
                    <ReConsecrateButton section="Resources — The Treasury" />
                </CardContent>
            </Card>

            {/* Footer */}
            <div className="text-center text-sm italic text-gray-500 mt-8">
                ✨ **Soli Deo Gloria** — To God alone be the glory ✨
            </div>
        </div>
    );
}