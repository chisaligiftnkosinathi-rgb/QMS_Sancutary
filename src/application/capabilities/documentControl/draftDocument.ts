import { Capability } from "../../domain/core/Capability";
import { CapabilityResult } from "../../domain/core/CapabilityResult";
import { DraftDocumentCommand } from "../../domain/document/commands/DocumentCommands";
import { Document } from "../../domain/document/entities/Document";
import { CanDraftDocumentPolicy } from "../../domain/document/policies/DocumentLifecyclePolicies";
import { CanonicalEvent } from "../../domain/core/CanonicalEvent";
import { echoLedger } from "../../domain/echo-ledger";
import { firestoreDocumentRepo } from "../../infrastructure/firestore/FirestoreDocumentRepository";

export const draftDocument: Capability<DraftDocumentCommand, CapabilityResult> = {
  name: "Document.Draft",
  execute: async (command: DraftDocumentCommand): Promise<CapabilityResult> => {
    
    // 1. Policy Evaluation
    const policyResult = await CanDraftDocumentPolicy.evaluate(command);
    if (!policyResult.allowed) {
      return {
        success: false,
        aggregateId: "",
        events: [],
        error: {
          code: "POLICY_VIOLATION",
          message: policyResult.reason || "Draft policy failed"
        }
      };
    }

    // 2. Aggregate Action
    const document = Document.draft({
      organizationId: command.organizationId,
      title: command.payload.title,
      type: command.payload.type,
      ownerId: command.payload.ownerId,
      contentUri: command.payload.contentUri
    });

    // Save to repository (if using state-based aggregate hydration)
    await firestoreDocumentRepo.save(document);

    // 3. Event Generation
    const event: CanonicalEvent = {
      eventId: `evt_${Date.now()}_${Math.floor(Math.random()*1000)}`,
      aggregate_id: document.id,
      aggregateType: "Document",
      type: "DocumentDrafted",
      timestamp: Date.now(),
      actorId: command.actorId,
      organizationId: command.organizationId,
      source: command.source,
      payload: {
        documentId: document.id,
        docCode: document.docCode,
        title: document.title,
        type: document.type,
        ownerId: document.ownerId,
        contentUri: document.contentUri,
        version: document.version
      }
    };

    // 4. Persistence to Ledger
    await echoLedger.append(event, command.actorId);

    return {
      success: true,
      aggregateId: document.id,
      events: [event]
    };
  }
};
