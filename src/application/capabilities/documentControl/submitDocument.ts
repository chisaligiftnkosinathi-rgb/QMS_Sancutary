import { Capability } from "../../domain/core/Capability";
import { CapabilityResult } from "../../domain/core/CapabilityResult";
import { SubmitDocumentCommand } from "../../domain/document/commands/DocumentCommands";
import { CanSubmitDocumentPolicy } from "../../domain/document/policies/DocumentLifecyclePolicies";
import { CanonicalEvent } from "../../domain/core/CanonicalEvent";
import { echoLedger } from "../../domain/echo-ledger";
import { firestoreDocumentRepo } from "../../infrastructure/firestore/FirestoreDocumentRepository";

export const submitDocument: Capability<SubmitDocumentCommand, CapabilityResult> = {
  name: "Document.Submit",
  execute: async (command: SubmitDocumentCommand): Promise<CapabilityResult> => {
    
    // 1. Hydrate Aggregate
    const document = await firestoreDocumentRepo.getById(command.payload.documentId);

    // 2. Policy Evaluation
    const policyResult = await CanSubmitDocumentPolicy.evaluate(command, { document });
    if (!policyResult.allowed) {
      return {
        success: false,
        aggregateId: document.id,
        events: [],
        error: {
          code: "POLICY_VIOLATION",
          message: policyResult.reason || "Submit policy failed"
        }
      };
    }

    // 3. Aggregate Action
    document.submit();
    await firestoreDocumentRepo.save(document);

    // 4. Event Generation
    const event: CanonicalEvent = {
      eventId: `evt_${Date.now()}_${Math.floor(Math.random()*1000)}`,
      aggregate_id: document.id,
      aggregateType: "Document",
      type: "DocumentSubmittedForApproval",
      timestamp: Date.now(),
      actorId: command.actorId,
      organizationId: command.organizationId,
      source: command.source,
      payload: {
        documentId: document.id,
        docCode: document.docCode,
        version: document.version
      }
    };

    // 5. Persistence to Ledger
    await echoLedger.append(event, command.actorId);

    return {
      success: true,
      aggregateId: document.id,
      events: [event]
    };
  }
};
