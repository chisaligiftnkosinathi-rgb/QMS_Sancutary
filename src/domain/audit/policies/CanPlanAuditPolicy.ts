import { Policy, PolicyResult } from "../../core/Policy";
import { PlanAuditCommand } from "../commands/PlanAuditCommand";

export class CanPlanAuditPolicy implements Policy<PlanAuditCommand> {
  evaluate(command: PlanAuditCommand): PolicyResult {
    const { payload } = command;
    
    if (!payload.organizationId) {
      return { isAllowed: false, reason: "Organization ID is required to plan an audit." };
    }
    if (!payload.scope) {
      return { isAllowed: false, reason: "Audit scope is required." };
    }
    if (!payload.auditorId) {
      return { isAllowed: false, reason: "Auditor ID is required." };
    }
    if (!payload.scheduledDate) {
      return { isAllowed: false, reason: "Scheduled Date is required." };
    }

    return { isAllowed: true };
  }
}
