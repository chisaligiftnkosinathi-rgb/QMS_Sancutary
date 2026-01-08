// src/app/api/proficiency_tests/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { db, serverTimestamp } from '@/lib/firebase';
import { verifyAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/ceremonialLogs'; 

interface Params {
  params: { id: string };
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const authResult = await verifyAuth(request);
    const testId = params.id;

    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    // 2. Document Retrieval
    const docRef = db.collection('proficiency_tests').doc(testId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ message: 'Proficiency Scroll not found in QA Ledger' }, { status: 404 });
    }

    return NextResponse.json({ test: { id: docSnap.id, ...docSnap.data() } }, { status: 200 });

  } catch (error) {
    console.error('Error at Read Detail Altar (Proficiency Test):', error);
    return NextResponse.json({ message: 'Internal Server Error during Detail Revelation' }, { status: 500 });
  }
}
// src/app/api/proficiency_tests/[id]/route.ts (continued)

const UPDATE_MANTLES = ['admin', 'Shepherd', 'Watchman'];

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const authResult = await verifyAuth(request);
    const testId = params.id;

    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    const { userToken } = authResult;

    // 2. Authorization Check (Mantle Verification)
    if (!UPDATE_MANTLES.includes(userToken.role)) {
      return NextResponse.json({ message: 'Forbidden: Insufficient Mantle Authority for Proficiency Refinement' }, { status: 403 });
    }

    const updates = await request.json();
    const docRef = db.collection('proficiency_tests').doc(testId);
    
    // Fetch current state for audit log comparison
    const docSnap = await docRef.get();
    if (!docSnap.exists) {
        return NextResponse.json({ message: 'Proficiency Scroll not found for refinement' }, { status: 404 });
    }
    const currentData = docSnap.data();

    // Prepare updates
    const updateData = {
        ...updates,
        updatedAt: serverTimestamp(),
        lastUpdatedBy: userToken.uid,
    };
    
    // 3. Document Refinement
    await docRef.update(updateData);

    // 4. Audit Log Binding (Synchronous Write)
    const auditDetails = {
        testName: currentData?.testName,
        // Crucial ISO 17025 audit points: linking CAPA status
        from: { resultStatus: currentData?.resultStatus, capaLink: currentData?.capaLink },
        to: { resultStatus: updates.resultStatus || currentData?.resultStatus, capaLink: updates.capaLink || currentData?.capaLink },
    };

    await logAuditAction(
        "update_proficiency_test",
        userToken,
        { collection: "proficiency_tests", docId: testId },
        auditDetails
    );

    return NextResponse.json({ id: testId, message: 'Proficiency Test Refinement Sealed' }, { status: 200 });

  } catch (error) {
    console.error('Error at Update Altar (Proficiency Test):', error);
    return NextResponse.json({ message: 'Internal Server Error during Refinement' }, { status: 500 });
  }
}
// src/app/api/proficiency_tests/[id]/route.ts (continued)

// Mantles authorized for DELETION
const DELETION_MANTLES = ['admin', 'Shepherd'];

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const authResult = await verifyAuth(request);
    const testId = params.id;

    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    const { userToken } = authResult;

    // 2. Authorization Check (Exalted Mantle Verification)
    if (!DELETION_MANTLES.includes(userToken.role)) {
      return NextResponse.json({ message: 'Forbidden: Insufficient Exalted Mantle Authority for Deletion' }, { status: 403 });
    }
    
    const docRef = db.collection('proficiency_tests').doc(testId);

    // Fetch details before deletion for the audit log
    const docSnap = await docRef.get();
    if (!docSnap.exists) {
        return NextResponse.json({ message: 'Proficiency Scroll not found for removal' }, { status: 404 });
    }
    const deletedData = docSnap.data();

    // 3. Document Deletion (Return to Silence)
    await docRef.delete();

    // 4. Audit Log Binding (Synchronous Write)
    const auditDetails = {
        testName: deletedData?.testName,
        provider: deletedData?.providerName,
        testimony: 'Proficiency Test record permanently removed from QA Ledger.',
    };

    await logAuditAction(
        "delete_proficiency_test",
        userToken,
        { collection: "proficiency_tests", docId: testId },
        auditDetails
    );

    return NextResponse.json({ message: 'Proficiency Scroll Returned to Silence' }, { status: 200 });

  } catch (error) {
    console.error('Error at Deletion Altar (Proficiency Test):', error);
    return NextResponse.json({ message: 'Internal Server Error during Return to Silence' }, { status: 500 });
  }
}