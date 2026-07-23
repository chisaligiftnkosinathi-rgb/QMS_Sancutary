import { planAudit } from "./planAudit";
import { Audit } from "../../domain/audit/entities/Audit";
import { echoLedger } from "../../domain/echo-ledger";

jest.mock("../../domain/echo-ledger", () => ({
  echoLedger: {
    append: jest.fn().mockResolvedValue(undefined),
  },
}));

describe("Audit.Plan Capability", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should successfully plan an audit and emit a canonical event", async () => {
    const command = {
      actorId: "user_123",
      organizationId: "org_703",
      timestamp: Date.now(),
      source: "web" as const,
      idempotencyKey: "idem_123",
      payload: {
        organizationId: "org_703",
        scope: "ISO 9001 Clause 8",
        auditorId: "gift_chisali",
        scheduledDate: "2026-08-01",
      }
    };

    const result = await planAudit.execute(command);

    // Verify Standard Result
    expect(result.success).toBe(true);
    expect(result.aggregateId).toMatch(/^AUD-\d{4}-/);
    expect(result.events).toHaveLength(1);

    // Verify EchoLedger Append
    expect(echoLedger.append).toHaveBeenCalledTimes(1);
    const appendedEvent = (echoLedger.append as jest.Mock).mock.calls[0][0];
    
    expect(appendedEvent.type).toBe("AuditPlanned");
    expect(appendedEvent.organization_id).toBe("org_703");
    expect(appendedEvent.aggregate_id).toBe(result.auditId);
    expect(appendedEvent.actor_id).toBe("user_123");
    expect(appendedEvent.payload.scope).toBe("ISO 9001 Clause 8");
  });

  it("should enforce business rules and throw an error on missing scope", async () => {
    const command = {
      actorId: "user_123",
      organizationId: "org_703",
      timestamp: Date.now(),
      source: "web" as const,
      idempotencyKey: "idem_456",
      payload: {
        organizationId: "org_703",
        scope: "", // Invalid
        auditorId: "gift_chisali",
        scheduledDate: "2026-08-01",
      }
    };

    await expect(planAudit.execute(command)).rejects.toThrow("Policy violation: Audit scope is required.");
    expect(echoLedger.append).not.toHaveBeenCalled();
  });
});
