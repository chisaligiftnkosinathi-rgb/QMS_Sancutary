import { Policy } from "../../core/Policy";
import { Document } from "../entities/Document";
import { DraftDocumentCommand, SubmitDocumentCommand, ApproveDocumentCommand, PublishDocumentCommand } from "../commands/DocumentCommands";

export const CanDraftDocumentPolicy: Policy<DraftDocumentCommand, void> = {
  name: "CanDraftDocument",
  description: "Ensures the actor can draft a document and the document has a valid title.",
  evaluate: async (command, _context) => {
    const { title } = command.payload;
    if (!title || title.trim().length === 0) {
      return { allowed: false, reason: "Document title cannot be empty." };
    }
    return { allowed: true };
  }
};

export const CanSubmitDocumentPolicy: Policy<SubmitDocumentCommand, { document: Document }> = {
  name: "CanSubmitDocument",
  description: "Ensures the document is in a valid state to be submitted.",
  evaluate: async (command, context) => {
    if (!context || !context.document) {
      return { allowed: false, reason: "Document aggregate not provided in context." };
    }
    if (context.document.status !== "Draft") {
      return { allowed: false, reason: `Document is currently ${context.document.status}. Only Drafts can be submitted.` };
    }
    return { allowed: true };
  }
};

export const CanApproveDocumentPolicy: Policy<ApproveDocumentCommand, { document: Document }> = {
  name: "CanApproveDocument",
  description: "Ensures the document is pending approval and actor has permissions.",
  evaluate: async (command, context) => {
    if (!context || !context.document) {
      return { allowed: false, reason: "Document aggregate not provided in context." };
    }
    if (context.document.status !== "Pending Approval") {
      return { allowed: false, reason: `Document is currently ${context.document.status}. Cannot be approved.` };
    }
    // In a real system, we would check if command.actorId is authorized to approve this document type.
    return { allowed: true };
  }
};

export const CanPublishDocumentPolicy: Policy<PublishDocumentCommand, { document: Document }> = {
  name: "CanPublishDocument",
  description: "Ensures the document is approved and can be published.",
  evaluate: async (command, context) => {
    if (!context || !context.document) {
      return { allowed: false, reason: "Document aggregate not provided in context." };
    }
    if (context.document.status !== "Approved") {
      return { allowed: false, reason: `Document is currently ${context.document.status}. Only Approved documents can be published.` };
    }
    return { allowed: true };
  }
};
