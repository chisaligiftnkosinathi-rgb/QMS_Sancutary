import { Command } from "../../core/Command";

export interface StartAuditPayload {
  auditId: string;
  actualDate: string;
}

export type StartAuditCommand = Command<StartAuditPayload>;
