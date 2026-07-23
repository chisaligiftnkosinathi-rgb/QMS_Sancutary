import { Policy, PolicyResult } from "../../core/Policy";
import { StartAuditCommand } from "../commands/StartAuditCommand";
import { Audit } from "../entities/Audit";

export class CanStartAuditPolicy implements Policy<StartAuditCommand, Audit> {
  evaluate(command: StartAuditCommand, aggregate?: Audit): PolicyResult {
    if (!aggregate) {
      return { isAllowed: false, reason: "Audit aggregate not found." };
    }

    if (aggregate.status !== "Planned") {
      return { isAllowed: false, reason: `Cannot start audit. Current status is ${aggregate.status}. Expected 'Planned'.` };
    }

    if (!command.payload.actualDate) {
      return { isAllowed: false, reason: "Actual date is required to start an audit." };
    }

    return { isAllowed: true };
  }
}
