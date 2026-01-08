 // src/app/api/proficiency_tests/route.ts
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
      return NextResponse.json({ message: 'Forbidden: Insufficient Mantle Authority for Proficiency Test Recording' }, { status: 403 });
    }

    const data = await request.json();

    // ISO 17025: Check for mandatory test identification data
    if (!data.testName || !data.providerName || !data.testDate || !data.resultStatus) {
      return NextResponse.json({ message: 'Integrity Check Failed: Missing mandatory proficiency test data' }, { status: 400 });
    }

    // 2. Document Creation
    const testData = {
      ...data,
      vendorId: userToken.vendorId, 
      createdAt: serverTimestamp(),
      createdBy: userToken.uid,
      // Key ISO 17025 Fields
      capaLink: data.capaLink || null, // Link to Corrective Action if resultStatus is 'Fail'
      testMethod: data.testMethod || 'Not Specified',
      resultStatus: data.resultStatus, // e.g., 'Pass', 'Fail', 'Pending'
    };

    const docRef = await db.collection('proficiency_tests').add(testData);

    // 3. Audit Log Binding
    const auditDetails = {
      testName: data.testName,
      provider: data.providerName,
      status: data.resultStatus,
    };

    await logAuditAction(
      "create_proficiency_test",
      userToken,
      { collection: "proficiency_tests", docId: docRef.id },
      auditDetails
    );

    return NextResponse.json({ id: docRef.id, message: 'Proficiency Test Results Consecrated into QA Ledger' }, { status: 201 });

  } catch (error) {
    console.error('Error at Create Altar (Proficiency Test):', error);
    return NextResponse.json({ message: 'Internal Server Error during Consecration' }, { status: 500 });
  }
}
// src/app/api/proficiency_tests/route.ts (continued)
// ... imports from above

export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    
    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }
    
    // 2. Document Retrieval
    const snapshot = await db.collection('proficiency_tests')
                             .orderBy('testDate', 'desc') 
                             .get();

    const tests = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    return NextResponse.json({ tests, message: 'QA Proficiency Ledger Revealed' }, { status: 200 });

  } catch (error) {
    console.error('Error at Read Altar (Proficiency Test):', error);
    return NextResponse.json({ message: 'Internal Server Error during Revelation' }, { status: 500 });
  }
}