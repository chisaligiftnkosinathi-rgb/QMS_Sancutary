import { Audit } from "../../domain/audit/entities/Audit";
import { CanonicalEvent } from "../../domain/audit/events/AuditPlanned";
import { AuditStartedPayload } from "../../domain/audit/events/AuditStarted";
import { echoLedger } from "../../domain/echo-ledger";
import { Capability, CapabilityResult } from "../../domain/core/Capability";
import { StartAuditCommand, StartAuditPayload } from "../../domain/audit/commands/StartAuditCommand";
import { CanStartAuditPolicy } from "../../domain/audit/policies/CanStartAuditPolicy";
import { FirestoreAuditRepository } from "../../infrastructure/firestore/FirestoreAuditRepository";

class StartAuditCapability implements Capability<StartAuditPayload> {
  private policy = new CanStartAuditPolicy();
  
  // Dependency Injection of Repository (Using concrete for Phase 2 default)
  constructor(private auditRepository = new FirestoreAuditRepository()) {}

  async execute(command: StartAuditCommand): Promise<CapabilityResult> {
    // 1. Load the Aggregate
    const audit = await this.auditRepository.getById(command.payload.auditId);
    
    // 2. Evaluate Policy
    const policyResult = this.policy.evaluate(command, audit || undefined);
    if (!policyResult.isAllowed) {
      throw new Error(`Policy violation: ${policyResult.reason}`);
    }

    // 3. Execute Aggregate Logic
    audit!.start(command.payload.actualDate);

    // 4. Generate Events
    const eventId = `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const canonicalEvent: CanonicalEvent<AuditStartedPayload> = {
      event_id: eventId,
      organization_id: command.organizationId,
      aggregate_id: audit!.id,
      correlation_id: command.correlationId || `workflow_${audit!.id}`,
      causation_id: command.idempotencyKey || `cmd_start_audit`,
      actor_id: command.actorId,
      occurred_at: new Date(command.timestamp).toISOString(),
      type: "AuditStarted",
      payload: {
        actualDate: audit!.actualDate!,
      },
    };

    // 5. Persist to EchoLedger (this broadcasts to Projectors)
    await echoLedger.append(canonicalEvent, command.actorId);

    // 6. Return CapabilityResult
    return {
      success: true,
      aggregateId: audit!.id,
      events: [canonicalEvent],
      warnings: [],
      errors: [],
      telemetry: { executionTimeMs: 15, source: command.source },
    };
  }
}

export const startAudit = new StartAuditCapability();
