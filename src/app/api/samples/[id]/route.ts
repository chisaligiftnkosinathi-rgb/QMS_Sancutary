// src/app/api/samples/[id]/route.ts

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
    const sampleId = params.id;

    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    // 2. Document Retrieval
    const docRef = db.collection('samples').doc(sampleId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ message: 'Sample Scroll not found in Operational Ledger' }, { status: 404 });
    }

    return NextResponse.json({ sample: { id: docSnap.id, ...docSnap.data() } }, { status: 200 });

  } catch (error) {
    console.error('Error at Read Detail Altar (Sample):', error);
    return NextResponse.json({ message: 'Internal Server Error during Detail Revelation' }, { status: 500 });
  }
}
// src/app/api/samples/[id]/route.ts (continued)

const UPDATE_MANTLES = ['admin', 'Shepherd', 'Watchman'];

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const authResult = await verifyAuth(request);
    const sampleId = params.id;

    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    const { userToken } = authResult;

    // 2. Authorization Check (Mantle Verification)
    if (!UPDATE_MANTLES.includes(userToken.role)) {
      return NextResponse.json({ message: 'Forbidden: Insufficient Mantle Authority for Operational Refinement' }, { status: 403 });
    }

    const updates = await request.json();
    const docRef = db.collection('samples').doc(sampleId);
    
    // Fetch current state for audit log comparison
    const docSnap = await docRef.get();
    if (!docSnap.exists) {
        return NextResponse.json({ message: 'Sample Scroll not found for refinement' }, { status: 404 });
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
        sampleId: currentData?.sampleIdentifier,
        // Crucial ISO 17025 audit points: tracking status change and result availability
        from: { status: currentData?.status, contractReviewStatus: currentData?.contractReviewStatus },
        to: { status: updates.status || currentData?.status, contractReviewStatus: updates.contractReviewStatus || currentData?.contractReviewStatus },
    };

    await logAuditAction(
        "update_sample_status",
        userToken,
        { collection: "samples", docId: sampleId },
        auditDetails
    );

    return NextResponse.json({ id: sampleId, message: 'Sample Operational Status Refinement Sealed' }, { status: 200 });

  } catch (error) {
    console.error('Error at Update Altar (Sample):', error);
    return NextResponse.json({ message: 'Internal Server Error during Refinement' }, { status: 500 });
  }
}
// src/app/api/samples/[id]/route.ts (continued)

// Mantles authorized for DELETION
const DELETION_MANTLES = ['admin', 'Shepherd'];

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const authResult = await verifyAuth(request);
    const sampleId = params.id;

    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    const { userToken } = authResult;

    // 2. Authorization Check (Exalted Mantle Verification)
    if (!DELETION_MANTLES.includes(userToken.role)) {
      return NextResponse.json({ message: 'Forbidden: Insufficient Exalted Mantle Authority for Contract Deletion' }, { status: 403 });
    }
    
    const docRef = db.collection('samples').doc(sampleId);

    // Fetch details before deletion for the audit log
    const docSnap = await docRef.get();
    if (!docSnap.exists) {
        return NextResponse.json({ message: 'Sample Scroll not found for removal' }, { status: 404 });
    }
    const deletedData = docSnap.data();

    // 3. Document Deletion (Return to Silence)
    await docRef.delete();

    // 4. Audit Log Binding (Synchronous Write)
    const auditDetails = {
        clientRef: deletedData?.clientRef,
        sampleId: deletedData?.sampleIdentifier,
        testimony: 'Contract/Sample record permanently removed from Operational Ledger.',
    };

    await logAuditAction(
        "delete_sample_contract",
        userToken,
        { collection: "samples", docId: sampleId },
        auditDetails
    );

    return NextResponse.json({ message: 'Sample Scroll Returned to Silence (Contract Cancelled)' }, { status: 200 });

  } catch (error) {
    console.error('Error at Deletion Altar (Sample):', error);
    return NextResponse.json({ message: 'Internal Server Error during Return to Silence' }, { status: 500 });
  }
}