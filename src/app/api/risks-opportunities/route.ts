// src/app/api/risks-opportunities/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { db, serverTimestamp } from '@/lib/firebase'; // Assuming firebase lib
import { verifyAuth } from '@/lib/auth'; // Assuming auth utility for session check
import { logAuditAction } from '@/lib/ceremonialLogs'; // Assuming utility for audit binding

// Mantles authorized to CREATE a Risk/Opportunity
const CREATION_MANTLES = ['admin', 'Shepherd', 'Watchman'];

export async function POST(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    
    // 1. Authentication Check (First Layer)
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    const { userToken, userData } = authResult;
    
    // 2. Authorization Check (Mantle Verification)
    if (!CREATION_MANTLES.includes(userToken.role)) {
      return NextResponse.json({ message: 'Forbidden: Insufficient Mantle Authority for Creation' }, { status: 403 });
    }

    const data = await request.json();

    // Ensure mandatory fields for integrity
    if (!data.title || !data.type || !data.riskLevel) {
      return NextResponse.json({ message: 'Integrity Check Failed: Missing mandatory risk data' }, { status: 400 });
    }

    // 3. Document Creation
    const riskData = {
      ...data,
      vendorId: userToken.vendorId || userData.vendorId, // Link to scope (if applicable)
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdBy: userToken.uid,
      status: 'Open',
    };

    const docRef = await db.collection('risks_opportunities').add(riskData);

    // 4. Audit Log Binding (Synchronous Write)
    const auditDetails = {
      title: data.title,
      type: data.type,
      riskLevel: data.riskLevel,
    };

    await logAuditAction(
      "create_risk",
      userToken,
      { collection: "risks_opportunities", docId: docRef.id },
      auditDetails
    );

    return NextResponse.json({ id: docRef.id, message: 'Risk Consecrated into Planning Ledger' }, { status: 201 });

  } catch (error) {
    console.error('Error at Create Altar (Risk):', error);
    return NextResponse.json({ message: 'Internal Server Error during Consecration' }, { status: 500 });
  }
}

// src/app/api/risks-opportunities/route.ts (continued)

export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    
    // 1. Authentication Check (Any authenticated user can read)
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    // This is a READ operation, so no further role check is strictly needed,
    // though Firestore rules will enforce fine-grained scope later.
    
    // 2. Document Retrieval
    const snapshot = await db.collection('risks_opportunities')
                             .orderBy('createdAt', 'desc')
                             .get();

    const risks = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    // No audit log required for READ operation
    
    return NextResponse.json({ risks, message: 'Planning Ledger Revealed' }, { status: 200 });

  } catch (error) {
    console.error('Error at Read Altar (Risk):', error);
    return NextResponse.json({ message: 'Internal Server Error during Revelation' }, { status: 500 });
  }
}