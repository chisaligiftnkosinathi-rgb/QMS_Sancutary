 // src/app/api/equipment/route.ts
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
      return NextResponse.json({ message: 'Forbidden: Insufficient Mantle Authority for Equipment Consecration' }, { status: 403 });
    }

    const data = await request.json();

    // ISO 17025: Check for mandatory traceability fields
    if (!data.identifier || !data.manufacturer || !data.calibrationStatus) {
      return NextResponse.json({ message: 'Integrity Check Failed: Missing mandatory equipment traceability data' }, { status: 400 });
    }

    // 2. Document Creation
    const equipmentData = {
      ...data,
      vendorId: userToken.vendorId, 
      createdAt: serverTimestamp(),
      createdBy: userToken.uid,
      status: 'In Use',
      // Key ISO 17025 Fields
      lastCalibrationDate: data.lastCalibrationDate || null,
      nextCalibrationDate: data.nextCalibrationDate || null,
      measurementTraceability: data.measurementTraceability || 'Unconfirmed',
    };

    const docRef = await db.collection('equipment').add(equipmentData);

    // 3. Audit Log Binding
    const auditDetails = {
      identifier: data.identifier,
      description: data.description,
      status: 'Created and Registered',
    };

    await logAuditAction(
      "create_equipment",
      userToken,
      { collection: "equipment", docId: docRef.id },
      auditDetails
    );

    return NextResponse.json({ id: docRef.id, message: 'Equipment Consecrated into Resources Ledger' }, { status: 201 });

  } catch (error) {
    console.error('Error at Create Altar (Equipment):', error);
    return NextResponse.json({ message: 'Internal Server Error during Consecration' }, { status: 500 });
  }
}
// src/app/api/equipment/route.ts (continued)
// ... imports from above

export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request);
    
    // 1. Authentication Check
    if (!authResult.isAuthenticated) {
      return NextResponse.json({ message: 'Seal Broken: Authentication Required' }, { status: 401 });
    }
    
    // 2. Document Retrieval
    const snapshot = await db.collection('equipment')
                             .orderBy('nextCalibrationDate', 'asc') // Order by next due date for proactive management
                             .get();

    const equipment = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    
    // No audit log for read operation

    return NextResponse.json({ equipment, message: 'Resources Ledger Revealed' }, { status: 200 });

  } catch (error) {
    console.error('Error at Read Altar (Equipment):', error);
    return NextResponse.json({ message: 'Internal Server Error during Revelation' }, { status: 500 });
  }
}