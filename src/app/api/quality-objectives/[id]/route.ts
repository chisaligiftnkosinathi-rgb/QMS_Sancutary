 // src/app/api/quality-objectives/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { verifyAuth } from '@/lib/auth';

interface Params {
  params: { id: string };
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const authResult = await verifyAuth(request);
    const objectiveId = params.id;

    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    // 2. Document Retrieval
    const docRef = db.collection('objectives').doc(objectiveId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ message: 'Scroll not found in Objectives Ledger' }, { status: 404 });
    }

    // No audit log required for READ
    return NextResponse.json({ objective: { id: docSnap.id, ...docSnap.data() } }, { status: 200 });

  } catch (error) {
    console.error('Error at Read Detail Altar (Objective):', error);
    return NextResponse.json({ message: 'Internal Server Error during Detail Revelation' }, { status: 500 });
  }
}
// src/app/api/quality-objectives/[id]/route.ts (continued)

import { serverTimestamp } from '@/lib/firebase';
import { logAuditAction } from '@/lib/ceremonialLogs';

// Mantles authorized to UPDATE a Quality Objective
const UPDATE_MANTLES = ['admin', 'Shepherd', 'Watchman'];

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const authResult = await verifyAuth(request);
    const objectiveId = params.id;

    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    const { userToken } = authResult;

    // 2. Authorization Check (Mantle Verification)
    if (!UPDATE_MANTLES.includes(userToken.role)) {
      return NextResponse.json({ message: 'Forbidden: Insufficient Mantle Authority for Refinement' }, { status: 403 });
    }

    const updates = await request.json();
    const docRef = db.collection('objectives').doc(objectiveId);
    
    // Fetch current state for audit log comparison
    const docSnap = await docRef.get();
    if (!docSnap.exists) {
        return NextResponse.json({ message: 'Scroll not found for refinement' }, { status: 404 });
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
        title: currentData?.title,
        from: { status: currentData?.status, progress: currentData?.progress || 0 },
        to: { status: updates.status || currentData?.status, progress: updates.progress || currentData?.progress },
    };

    await logAuditAction(
        "update_objective",
        userToken,
        { collection: "objectives", docId: objectiveId },
        auditDetails
    );

    return NextResponse.json({ id: objectiveId, message: 'Objective Refinement Sealed' }, { status: 200 });

  } catch (error) {
    console.error('Error at Update Altar (Objective):', error);
    return NextResponse.json({ message: 'Internal Server Error during Refinement' }, { status: 500 });
  }
}
// src/app/api/quality-objectives/[id]/route.ts (continued)

// Mantles authorized for DELETION
const DELETION_MANTLES = ['admin', 'Shepherd'];

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const authResult = await verifyAuth(request);
    const objectiveId = params.id;

    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    const { userToken } = authResult;

    // 2. Authorization Check (Exalted Mantle Verification)
    if (!DELETION_MANTLES.includes(userToken.role)) {
      return NextResponse.json({ message: 'Forbidden: Insufficient Exalted Mantle Authority for Deletion' }, { status: 403 });
    }
    
    const docRef = db.collection('objectives').doc(objectiveId);

    // Fetch details before deletion for the audit log
    const docSnap = await docRef.get();
    if (!docSnap.exists) {
        return NextResponse.json({ message: 'Scroll not found for removal' }, { status: 404 });
    }
    const deletedData = docSnap.data();

    // 3. Document Deletion (Return to Silence)
    await docRef.delete();

    // 4. Audit Log Binding (Synchronous Write)
    const auditDetails = {
        title: deletedData?.title,
        targetValue: deletedData?.targetValue,
        testimony: 'Record permanently removed from active Planning Ledger.',
    };

    await logAuditAction(
        "delete_objective",
        userToken,
        { collection: "objectives", docId: objectiveId },
        auditDetails
    );

    return NextResponse.json({ message: 'Objective Scroll Returned to Silence' }, { status: 200 });

  } catch (error) {
    console.error('Error at Deletion Altar (Objective):', error);
    return NextResponse.json({ message: 'Internal Server Error during Return to Silence' }, { status: 500 });
  }
}