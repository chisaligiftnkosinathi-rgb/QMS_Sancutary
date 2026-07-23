import { DocumentType } from "../value-objects/DocumentType";

export interface DocumentDraftedPayload {
  documentId: string;
  docCode: string;
  title: string;
  type: DocumentType;
  ownerId: string;
  contentUri: string;
  version: string;
}

export interface DocumentSubmittedForApprovalPayload {
  documentId: string;
  docCode: string;
  version: string;
}

export interface DocumentApprovedPayload {
  documentId: string;
  docCode: string;
  version: string;
}

export interface DocumentPublishedPayload {
  documentId: string;
  docCode: string;
  version: string;
  effectiveDate: string;
  reviewDate: string;
}

export interface DocumentArchivedPayload {
  documentId: string;
  docCode: string;
}
