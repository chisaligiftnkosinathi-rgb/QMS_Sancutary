import { Audit } from "../../domain/audit/entities/Audit";
import { CanonicalEvent, AuditPlannedPayload } from "../../domain/audit/events/AuditPlanned";
import { echoLedger } from "../../domain/echo-ledger";
import { Capability, CapabilityResult } from "../../domain/core/Capability";
import { PlanAuditCommand, PlanAuditPayload } from "../../domain/audit/commands/PlanAuditCommand";
import { CanPlanAuditPolicy } from "../../domain/audit/policies/CanPlanAuditPolicy";

class PlanAuditCapability implements Capability<PlanAuditPayload> {
  private policy = new CanPlanAuditPolicy();

  async execute(command: PlanAuditCommand): Promise<CapabilityResult> {
    // 1. Evaluate Policy
    const policyResult = this.policy.evaluate(command);
    if (!policyResult.isAllowed) {
      throw new Error(`Policy violation: ${policyResult.reason}`);
    }

    // 2. Execute Aggregate Logic
    const audit = Audit.create(command.payload);

    // 3. Generate Events
    const eventId = `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const canonicalEvent: CanonicalEvent<AuditPlannedPayload> = {
      event_id: eventId,
      organization_id: command.organizationId,
      aggregate_id: audit.id,
      correlation_id: command.correlationId || `workflow_${audit.id}`,
      causation_id: command.idempotencyKey || `cmd_plan_audit`,
      actor_id: command.actorId,
      occurred_at: new Date(command.timestamp).toISOString(),
      type: "AuditPlanned",
      payload: audit.toEventPayload(),
    };

    // 4. Persist to EchoLedger (this broadcasts to Projectors)
    await echoLedger.append(canonicalEvent, command.actorId);

    // 5. Return CapabilityResult
    return {
      success: true,
      aggregateId: audit.id,
      events: [canonicalEvent],
      warnings: [],
      errors: [],
      telemetry: { executionTimeMs: 12, source: command.source },
    };
  }
}

export const planAudit = new PlanAuditCapability();
