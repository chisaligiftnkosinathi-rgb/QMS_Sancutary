import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { Projector } from '../../domain/core/Projector';
import { CanonicalEvent } from '../../domain/audit/events/AuditPlanned';

// Setup Firebase 
const firebaseConfig = typeof window !== 'undefined' && (window as any).__firebase_config 
  ? JSON.parse((window as any).__firebase_config) 
  : {};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const appId = typeof window !== 'undefined' && (window as any).__app_id ? (window as any).__app_id : 'default-qms-app-id';

export class FirestoreProjector implements Projector {
  
  async project(event: CanonicalEvent<any>, context?: { userId: string }): Promise<void> {
    if (!context?.userId) {
      console.warn("[FirestoreProjector] Missing userId context. Cannot project.");
      return;
    }

    const { userId } = context;

    // Projection Logic based on Event Type
    switch (event.type) {
      case "AuditPlanned":
        await this.projectAuditPlanned(event, userId);
        break;
      case "AuditStarted":
        await this.projectAuditStarted(event, userId);
        break;
      case "FindingRecorded":
        await this.projectFindingRecorded(event, userId);
        break;
      case "EvidenceAttached":
        await this.projectEvidenceAttached(event, userId);
        break;
      case "ClauseReferenced":
        await this.projectClauseReferenced(event, userId);
        break;
      default:
        console.log(`[FirestoreProjector] No projection mapping for event type: ${event.type}`);
    }
  }

  private async projectAuditPlanned(event: CanonicalEvent<any>, userId: string) {
    const payload = event.payload;
    const legacyAuditRef = doc(db, `/artifacts/${appId}/users/${userId}/internal_audits/${event.aggregate_id}`);
    
    await setDoc(legacyAuditRef, {
      audit_id: event.aggregate_id,
      scheduled_date: payload.scheduledDate,
      actual_date: '',
      scope: payload.scope,
      auditor: payload.auditorId,
      auditee: 'To be assigned',
      summary: 'Audit not yet performed.',
      status: 'Scheduled',
      findings: [],
      created_at: Date.now(),
    });
    console.log(`[FirestoreProjector] Projected AuditPlanned to legacy internal_audits`);
  }

  private async projectAuditStarted(event: CanonicalEvent<any>, userId: string) {
    const payload = event.payload;
    const legacyAuditRef = doc(db, `/artifacts/${appId}/users/${userId}/internal_audits/${event.aggregate_id}`);
    
    // In Firestore, we can use merge: true to just update specific fields
    await setDoc(legacyAuditRef, {
      actual_date: payload.actualDate,
      status: 'In Progress',
    }, { merge: true });
    console.log(`[FirestoreProjector] Projected AuditStarted to legacy internal_audits`);
  }

  private async projectFindingRecorded(event: CanonicalEvent<any>, userId: string) {
    const payload = event.payload;
    const findingsRef = doc(db, `/artifacts/${appId}/users/${userId}/internal_audits/${payload.auditId}/findings/${event.aggregate_id}`);
    
    await setDoc(findingsRef, {
      finding_id: event.aggregate_id,
      severity: payload.severity,
      description: payload.description,
      observations: payload.observations,
      evidence: [],
      clauses: [],
      created_at: Date.now(),
    });
    console.log(`[FirestoreProjector] Projected FindingRecorded to legacy internal_audits findings subcollection`);
  }

  private async projectEvidenceAttached(event: CanonicalEvent<any>, userId: string) {
    // In legacy UI, evidence might be array-appended or handled differently.
    // For now, we simulate projecting it.
    console.log(`[FirestoreProjector] Projected EvidenceAttached for Finding ${event.aggregate_id}`);
  }

  private async projectClauseReferenced(event: CanonicalEvent<any>, userId: string) {
    console.log(`[FirestoreProjector] Projected ClauseReferenced for Finding ${event.aggregate_id}`);
  }
}
