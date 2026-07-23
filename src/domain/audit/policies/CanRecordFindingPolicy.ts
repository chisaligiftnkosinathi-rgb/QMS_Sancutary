import { Policy, PolicyResult } from "../../core/Policy";
import { RecordFindingCommand } from "../commands/RecordFindingCommand";
import { Audit } from "../entities/Audit";

export class CanRecordFindingPolicy implements Policy<RecordFindingCommand, Audit> {
  evaluate(command: RecordFindingCommand, aggregate?: Audit): PolicyResult {
    if (!aggregate) {
      return { isAllowed: false, reason: "Parent Audit aggregate not found." };
    }

    // Business Rule: Findings can only be recorded against an Active audit.
    if (aggregate.status !== "Active") {
      return { isAllowed: false, reason: `Cannot record findings. Current audit status is ${aggregate.status}. Expected 'Active'.` };
    }

    const { payload } = command;

    if (!payload.severity) {
      return { isAllowed: false, reason: "Finding severity is required." };
    }

    if (!payload.observations || payload.observations.length === 0) {
      return { isAllowed: false, reason: "At least one factual observation is required to justify a finding." };
    }

    return { isAllowed: true };
  }
}
