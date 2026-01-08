 // src/app/api/equipment/[id]/route.ts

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
    const equipmentId = params.id;

    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    // 2. Document Retrieval
    const docRef = db.collection('equipment').doc(equipmentId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ message: 'Equipment Scroll not found in Resources Ledger' }, { status: 404 });
    }

    return NextResponse.json({ equipment: { id: docSnap.id, ...docSnap.data() } }, { status: 200 });

  } catch (error) {
    console.error('Error at Read Detail Altar (Equipment):', error);
    return NextResponse.json({ message: 'Internal Server Error during Detail Revelation' }, { status: 500 });
  }
}

// src/app/api/equipment/[id]/route.ts (continued)

const UPDATE_MANTLES = ['admin', 'Shepherd', 'Watchman'];

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const authResult = await verifyAuth(request);
    const equipmentId = params.id;

    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    const { userToken } = authResult;

    // 2. Authorization Check (Mantle Verification)
    if (!UPDATE_MANTLES.includes(userToken.role)) {
      return NextResponse.json({ message: 'Forbidden: Insufficient Mantle Authority for Equipment Refinement' }, { status: 403 });
    }

    const updates = await request.json();
    const docRef = db.collection('equipment').doc(equipmentId);
    
    // Fetch current state for audit log comparison
    const docSnap = await docRef.get();
    if (!docSnap.exists) {
        return NextResponse.json({ message: 'Equipment Scroll not found for refinement' }, { status: 404 });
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
        identifier: currentData?.identifier,
        // Crucial ISO 17025 audit points:
        from: { calibrationStatus: currentData?.calibrationStatus, nextCalibrationDate: currentData?.nextCalibrationDate },
        to: { calibrationStatus: updates.calibrationStatus || currentData?.calibrationStatus, nextCalibrationDate: updates.nextCalibrationDate || currentData?.nextCalibrationDate },
    };

    await logAuditAction(
        "update_equipment",
        userToken,
        { collection: "equipment", docId: equipmentId },
        auditDetails
    );

    return NextResponse.json({ id: equipmentId, message: 'Equipment Refinement Sealed' }, { status: 200 });

  } catch (error) {
    console.error('Error at Update Altar (Equipment):', error);
    return NextResponse.json({ message: 'Internal Server Error during Refinement' }, { status: 500 });
  }
}
// src/app/api/equipment/[id]/route.ts (continued)

// Mantles authorized for DELETION
const DELETION_MANTLES = ['admin', 'Shepherd'];

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const authResult = await verifyAuth(request);
    const equipmentId = params.id;

    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }

    const { userToken } = authResult;

    // 2. Authorization Check (Exalted Mantle Verification)
    if (!DELETION_MANTLES.includes(userToken.role)) {
      return NextResponse.json({ message: 'Forbidden: Insufficient Exalted Mantle Authority for Deletion' }, { status: 403 });
    }
    
    const docRef = db.collection('equipment').doc(equipmentId);

    // Fetch details before deletion for the audit log
    const docSnap = await docRef.get();
    if (!docSnap.exists) {
        return NextResponse.json({ message: 'Equipment Scroll not found for removal' }, { status: 404 });
    }
    const deletedData = docSnap.data();

    // 3. Document Deletion (Return to Silence)
    await docRef.delete();

    // 4. Audit Log Binding (Synchronous Write)
    const auditDetails = {
        identifier: deletedData?.identifier,
        status: deletedData?.calibrationStatus,
        testimony: 'Equipment record permanently retired from Resources Ledger.',
    };

    await logAuditAction(
        "delete_equipment",
        userToken,
        { collection: "equipment", docId: equipmentId },
        auditDetails
    );

    return NextResponse.json({ message: 'Equipment Scroll Returned to Silence' }, { status: 200 });

  } catch (error) {
    console.error('Error at Deletion Altar (Equipment):', error);
    return NextResponse.json({ message: 'Internal Server Error during Return to Silence' }, { status: 500 });
  }
}