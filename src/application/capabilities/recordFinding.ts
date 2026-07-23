import { AuditRepository } from "../../domain/audit/repositories/AuditRepository";
import { FindingRepository } from "../../domain/audit/repositories/FindingRepository";
import { Finding } from "../../domain/audit/entities/Finding";
import { echoLedger } from "../../domain/echo-ledger";
import { Capability, CapabilityResult } from "../../domain/core/Capability";
import { RecordFindingCommand, RecordFindingPayload } from "../../domain/audit/commands/RecordFindingCommand";
import { CanRecordFindingPolicy } from "../../domain/audit/policies/CanRecordFindingPolicy";
import { FindingRecordedPayload, EvidenceAttachedPayload, ClauseReferencedPayload } from "../../domain/audit/events/FindingEvents";
import { CanonicalEvent } from "../../domain/audit/events/AuditPlanned";
import { FirestoreAuditRepository } from "../../infrastructure/firestore/FirestoreAuditRepository";
import { FirestoreFindingRepository } from "../../infrastructure/firestore/FirestoreFindingRepository";

class RecordFindingCapability implements Capability<RecordFindingPayload> {
  private policy = new CanRecordFindingPolicy();
  
  constructor(
    private auditRepository: AuditRepository = new FirestoreAuditRepository(),
    private findingRepository: FindingRepository = new FirestoreFindingRepository()
  ) {}

  async execute(command: RecordFindingCommand): Promise<CapabilityResult> {
    const parentAudit = await this.auditRepository.getById(command.payload.auditId);
    
    // 1. Evaluate Policy (Requires parent aggregate to be Active)
    const policyResult = this.policy.evaluate(command, parentAudit || undefined);
    if (!policyResult.isAllowed) {
      throw new Error(`Policy violation: ${policyResult.reason}`);
    }

    // 2. Execute Aggregate Logic (Create Finding Aggregate)
    const finding = Finding.create({
      auditId: command.payload.auditId,
      organizationId: command.organizationId,
      severity: command.payload.severity,
      description: command.payload.description,
      observations: command.payload.observations,
      clauseReferences: command.payload.clauseReferences,
      evidence: command.payload.evidence,
    });

    const events: CanonicalEvent<any>[] = [];
    const correlationId = command.correlationId || `workflow_${finding.auditId}`;
    const baseEventProps = {
      organization_id: command.organizationId,
      aggregate_id: finding.id,
      correlation_id: correlationId,
      actor_id: command.actorId,
      occurred_at: new Date(command.timestamp).toISOString(),
    };

    // 3a. Generate Event: FindingRecorded
    events.push({
      ...baseEventProps,
      event_id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      causation_id: command.idempotencyKey || `cmd_record_finding`,
      type: "FindingRecorded",
      payload: {
        auditId: finding.auditId,
        severity: finding.severity,
        description: finding.description,
        observations: finding.observations,
      } as FindingRecordedPayload,
    });

    // 3b. Generate Events: EvidenceAttached (One for each piece of evidence)
    finding.evidence.forEach(ev => {
      events.push({
        ...baseEventProps,
        event_id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        causation_id: events[0].event_id, // Causation is the finding record event
        type: "EvidenceAttached",
        payload: {
          findingId: finding.id,
          evidence: ev,
        } as EvidenceAttachedPayload,
      });
    });

    // 3c. Generate Events: ClauseReferenced (One for each clause)
    finding.clauseReferences.forEach(clause => {
      events.push({
        ...baseEventProps,
        event_id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        causation_id: events[0].event_id,
        type: "ClauseReferenced",
        payload: {
          findingId: finding.id,
          clauseReference: clause,
        } as ClauseReferencedPayload,
      });
    });

    // 4. Persist to EchoLedger (this broadcasts to Projectors)
    for (const ev of events) {
      await echoLedger.append(ev, command.actorId);
    }

    // 5. Return CapabilityResult
    return {
      success: true,
      aggregateId: finding.id,
      events: events,
      warnings: [],
      errors: [],
      telemetry: { executionTimeMs: 25, source: command.source, eventsEmitted: events.length },
    };
  }
}

export const recordFinding = new RecordFindingCapability();
