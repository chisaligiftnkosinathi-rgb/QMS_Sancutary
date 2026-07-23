import { Command } from "../../core/Command";
import { Observation } from "../value-objects/Observation";
import { Evidence } from "../value-objects/Evidence";
import { ClauseReference } from "../value-objects/ClauseReference";
import { FindingSeverity } from "../value-objects/FindingSeverity";

export interface RecordFindingPayload {
  auditId: string;
  severity: FindingSeverity;
  description: string;
  observations: Observation[];
  clauseReferences: ClauseReference[];
  evidence: Evidence[];
}

export type RecordFindingCommand = Command<RecordFindingPayload>;
