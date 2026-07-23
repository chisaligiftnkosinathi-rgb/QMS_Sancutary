import { CanonicalEvent } from "../../domain/core/CanonicalEvent";
import { Projector } from "../../domain/core/Projector";

export interface ProjectedDocument {
  id: string;
  docCode: string;
  title: string;
  type: string;
  version: string;
  effectiveDate: string;
  reviewDate: string;
  ownerId: string;
  status: string;
  filePath: string;
  supersededBy: string | null;
}

export class FirestoreDocumentProjector implements Projector {
  // In a real app, this represents a Firestore Collection e.g., 'qms_documents'
  private projectedState: Map<string, ProjectedDocument> = new Map();

  public async project(event: CanonicalEvent, context?: any): Promise<void> {
    if (event.aggregateType !== "Document") return;

    console.log(`[FirestoreDocumentProjector] Projecting ${event.type} for ${event.aggregate_id}`);

    switch (event.type) {
      case "DocumentDrafted": {
        this.projectedState.set(event.aggregate_id, {
          id: event.aggregate_id,
          docCode: event.payload.docCode,
          title: event.payload.title,
          type: event.payload.type,
          version: event.payload.version,
          effectiveDate: "",
          reviewDate: "",
          ownerId: event.payload.ownerId,
          status: "Draft",
          filePath: event.payload.contentUri,
          supersededBy: null,
        });
        break;
      }
      case "DocumentSubmittedForApproval": {
        const doc = this.projectedState.get(event.aggregate_id);
        if (doc) doc.status = "Pending Approval";
        break;
      }
      case "DocumentApproved": {
        const doc = this.projectedState.get(event.aggregate_id);
        if (doc) doc.status = "Approved";
        break;
      }
      case "DocumentPublished": {
        const doc = this.projectedState.get(event.aggregate_id);
        if (doc) {
          doc.status = "Active"; // 'Published' in domain maps to 'Active' in legacy UI
          doc.version = event.payload.version;
          doc.effectiveDate = event.payload.effectiveDate;
          doc.reviewDate = event.payload.reviewDate;
        }
        break;
      }
      case "DocumentArchived": {
        const doc = this.projectedState.get(event.aggregate_id);
        if (doc) doc.status = "Archived";
        break;
      }
    }
  }

  // Helper for UI to fetch projections synchronously from memory
  public getAllDocuments(): ProjectedDocument[] {
    return Array.from(this.projectedState.values());
  }
}

export const firestoreDocumentProjector = new FirestoreDocumentProjector();
