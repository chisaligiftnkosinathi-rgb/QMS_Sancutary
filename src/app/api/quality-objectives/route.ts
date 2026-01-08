 // src/app/api/quality-objectives/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db, serverTimestamp } from '@/lib/firebase';
import { verifyAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/ceremonialLogs'; 

const CREATION_MANTLES = ['admin', 'Shepherd', 'Watchman'];

export async function POST(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    
    // 1. Authentication & Authorization Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }
    const { userToken } = authResult;
    
    if (!CREATION_MANTLES.includes(userToken.role)) {
      return NextResponse.json({ message: 'Forbidden: Insufficient Mantle Authority for Creation' }, { status: 403 });
    }

    const data = await request.json();

    if (!data.title || !data.targetValue || !data.responsibleMantle) {
      return NextResponse.json({ message: 'Integrity Check Failed: Missing mandatory objective data' }, { status: 400 });
    }

    // 2. Document Creation
    const objectiveData = {
      ...data,
      vendorId: userToken.vendorId, 
      createdAt: serverTimestamp(),
      createdBy: userToken.uid,
      status: 'Proposed',
    };

    const docRef = await db.collection('objectives').add(objectiveData);

    // 3. Audit Log Binding
    const auditDetails = {
      title: data.title,
      target: data.targetValue,
      responsible: data.responsibleMantle,
    };

    await logAuditAction(
      "create_objective",
      userToken,
      { collection: "objectives", docId: docRef.id },
      auditDetails
    );

    return NextResponse.json({ id: docRef.id, message: 'Objective Consecrated into Planning Ledger' }, { status: 201 });

  } catch (error) {
    console.error('Error at Create Altar (Objective):', error);
    return NextResponse.json({ message: 'Internal Server Error during Consecration' }, { status: 500 });
  }
}
// src/app/api/quality-objectives/route.ts (continued)
// ... imports from above

export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    
    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }
    
    // 2. Document Retrieval
    const snapshot = await db.collection('objectives')
                             .orderBy('createdAt', 'desc')
                             .get();

    const objectives = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    return NextResponse.json({ objectives, message: 'Objectives Ledger Revealed' }, { status: 200 });

  } catch (error) {
    console.error('Error at Read Altar (Objective):', error);
    return NextResponse.json({ message: 'Internal Server Error during Revelation' }, { status: 500 });
  }
}