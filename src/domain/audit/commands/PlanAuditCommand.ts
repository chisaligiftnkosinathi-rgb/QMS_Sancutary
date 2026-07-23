import { Command } from "../../core/Command";

export interface PlanAuditPayload {
  organizationId: string;
  scope: string;
  auditorId: string;
  scheduledDate: string;
}

export type PlanAuditCommand = Command<PlanAuditPayload>;
