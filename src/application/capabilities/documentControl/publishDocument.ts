import { Capability } from "../../domain/core/Capability";
import { CapabilityResult } from "../../domain/core/CapabilityResult";
import { PublishDocumentCommand } from "../../domain/document/commands/DocumentCommands";
import { CanPublishDocumentPolicy } from "../../domain/document/policies/DocumentLifecyclePolicies";
import { CanonicalEvent } from "../../domain/core/CanonicalEvent";
import { echoLedger } from "../../domain/echo-ledger";
import { firestoreDocumentRepo } from "../../infrastructure/firestore/FirestoreDocumentRepository";

export const publishDocument: Capability<PublishDocumentCommand, CapabilityResult> = {
  name: "Document.Publish",
  execute: async (command: PublishDocumentCommand): Promise<CapabilityResult> => {
    
    const document = await firestoreDocumentRepo.getById(command.payload.documentId);

    const policyResult = await CanPublishDocumentPolicy.evaluate(command, { document });
    if (!policyResult.allowed) {
      return {
        success: false,
        aggregateId: document.id,
        events: [],
        error: {
          code: "POLICY_VIOLATION",
          message: policyResult.reason || "Publish policy failed"
        }
      };
    }

    document.publish(command.payload.effectiveDate, command.payload.reviewDate);
    await firestoreDocumentRepo.save(document);

    const event: CanonicalEvent = {
      eventId: `evt_${Date.now()}_${Math.floor(Math.random()*1000)}`,
      aggregate_id: document.id,
      aggregateType: "Document",
      type: "DocumentPublished",
      timestamp: Date.now(),
      actorId: command.actorId,
      organizationId: command.organizationId,
      source: command.source,
      payload: {
        documentId: document.id,
        docCode: document.docCode,
        version: document.version,
        effectiveDate: document.effectiveDate,
        reviewDate: document.reviewDate
      }
    };

    await echoLedger.append(event, command.actorId);

    return {
      success: true,
      aggregateId: document.id,
      events: [event]
    };
  }
};
