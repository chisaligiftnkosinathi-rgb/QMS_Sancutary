 // src/app/api/samples/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db, serverTimestamp } from '@/lib/firebase';
import { verifyAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/ceremonialLogs'; 

// Only high authority can accept a contract (create a sample/job)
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
      return NextResponse.json({ message: 'Forbidden: Insufficient Mantle Authority to Accept Contract (Create Sample)' }, { status: 403 });
    }

    const data = await request.json();

    // ISO 17025: Check for mandatory contract review data
    if (!data.clientRef || !data.sampleIdentifier || !data.testMethod || !data.contractReviewStatus) {
      return NextResponse.json({ message: 'Integrity Check Failed: Missing mandatory sample/contract review data' }, { status: 400 });
    }

    // 2. Document Creation (Job initiation)
    const sampleData = {
      ...data,
      vendorId: userToken.vendorId, 
      createdAt: serverTimestamp(),
      createdBy: userToken.uid,
      status: 'Awaiting Test',
      // Key ISO 17025 Fields
      contractReviewStatus: data.contractReviewStatus, // e.g., 'Completed', 'Pending'
      methodReference: data.testMethod, // The specific testing standard being used
      isSubcontracted: data.isSubcontracted || false,
    };

    const docRef = await db.collection('samples').add(sampleData);

    // 3. Audit Log Binding
    const auditDetails = {
      clientRef: data.clientRef,
      sampleId: data.sampleIdentifier,
      testMethod: data.testMethod,
      status: 'Contract Accepted',
    };

    await logAuditAction(
      "create_sample_contract",
      userToken,
      { collection: "samples", docId: docRef.id },
      auditDetails
    );

    return NextResponse.json({ id: docRef.id, message: 'Sample and Contract Consecrated into Operational Ledger' }, { status: 201 });

  } catch (error) {
    console.error('Error at Create Altar (Sample/Contract):', error);
    return NextResponse.json({ message: 'Internal Server Error during Consecration' }, { status: 500 });
  }
}
// src/app/api/samples/route.ts (continued)
// ... imports from above

export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    
    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }
    
    // 2. Document Retrieval
    const snapshot = await db.collection('samples')
                             .orderBy('createdAt', 'asc') // Order by creation date for work flow
                             .get();

    const samples = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    return NextResponse.json({ samples, message: 'Operational Ledger Revealed' }, { status: 200 });

  } catch (error) {
    console.error('Error at Read Altar (Sample):', error);
    return NextResponse.json({ message: 'Internal Server Error during Revelation' }, { status: 500 });
  }
}